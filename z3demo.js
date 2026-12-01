import { init } from 'z3-solver';

const { Context } = await init();
const { Solver, Int, And, Or, Distinct } = new Context("main");

const solver = new Solver();

/*
const x = Int.const('x');  // x is a Z3 integer
solver.add(And(x.le(10), x.ge(9)));  // x <= 10, x >=9

// Run Z3 solver, find solution and sat/unsat

if (await solver.check() === "sat") {

    // Extract value for x
    let model = solver.model();
    let xVal = parseInt(model.eval(x).toString());
    console.log(`sat. A valid value for x is: ${xVal}`);

} else {

    console.log("unsat. Could not find a valid value for x.");

}
*/

// Re-solving the four pets puzzle
const x = Int.const('x'); // Bob
const y = Int.const('y'); // Mary
const z = Int.const('z'); // Cathy
const w = Int.const('w'); // Sue

solver.add(And(x.eq(2))); // x (Bob) has a dog (2nd pet)
solver.add(And(y.le(3), y.ge(1))); // y (Mary) does not have a fish (Any pet but fish which is 4th)
solver.add(And(z.le(4), z.ge(1))); // z (Cathy) could have any pet
solver.add(And(w.eq(3))); // w (Sue) has a pet with two legs (Bird, 3rd pet)
solver.add(Distinct(x, y, z, w)); // Everyone has a different pet

if (await solver.check() === "sat") {
    let model = solver.model();
    let xVal = parseInt(model.eval(x).toString());
    console.log(`sat. A valid value for x is: ${xVal}`);
    let yVal = parseInt(model.eval(y).toString());
    console.log(`sat. A valid value for y is: ${yVal}`);
    let zVal = parseInt(model.eval(z).toString());
    console.log(`sat. A valid value for z is: ${zVal}`);
    let wVal = parseInt(model.eval(w).toString());
    console.log(`sat. A valid value for w is: ${wVal} \n`);
} else {
    console.log("unsat. Could not find a valid value. \n");
}


/* In a tile based game world, there is a rectangular fenced-in area.
The left fence side is at tile x=5, the right fence side is at x=10,
the top fence side is at y=15, the bottom fence side is at y=25. Using Z3,
express the constraint of being "inside" the fence, and then generate one
possible value for x and y of being inside the fence (for example, we want
to use Z3 to pick the value for where to place a cow inside the fence). */

solver.reset();
const xPos = Int.const('x'); // horizontal
const yPos = Int.const('y'); // vertical

solver.add(And(xPos.le(10), xPos.ge(5))); // horizontal range
solver.add(And(yPos.le(25), yPos.ge(15))); // vertical range

if (await solver.check() === "sat") {
    let model = solver.model();
    let xVal = parseInt(model.eval(x).toString());
    console.log(`sat. A valid x-coordinate is: ${xVal}`);
    let yVal = parseInt(model.eval(y).toString());
    console.log(`sat. A valid y-coordinate is: ${yVal} \n`);
} else {
    console.log("unsat. Could not find a valid value. \n");
}

solver.reset();
solver.add(And(xPos.ge(8)));
solver.add(And(yPos.ge(20)));
solver.add(Or(xPos.lt(5), xPos.gt(10), yPos.lt(15), yPos.gt(25))); // exclude values in fence

if (await solver.check() === "sat") {
    let model = solver.model();
    let xVal = parseInt(model.eval(x).toString());
    console.log(`sat. A valid x-coordinate is: ${xVal}`);
    let yVal = parseInt(model.eval(y).toString());
    console.log(`sat. A valid y-coordinate is: ${yVal} \n`);
} else {
    console.log("unsat. Could not find a valid value. \n");
}

/* Place a wheelbarrow inside a fenced-in area.
Place mushrooms outside of the fenced-in area, avoiding existing mushrooms
Place 2-3 signs next to a path
Place a beehive anywhere there isn't already something present. */

solver.reset();
const wheeX = Int.const('wb_x'); // wheelbarrow x
const wheeY = Int.const('wb_y'); // wheelbarrow y

const mushroomCount = Number(process.argv[2] ?? 3);
if (!Number.isInteger(mushroomCount) || mushroomCount < 0) {
    throw new RangeError('Must place at least 1 mushroom');
}

const mushrooms = Array.from({ length: mushroomCount }, (_, index) => [
    Int.const(`mush${index + 1}_x`),
    Int.const(`mush${index + 1}_y`)
]);

// Place the wheelbarrow inside the fenced-in area.
solver.add(And(wheeX.lt(10), wheeX.gt(5)));
solver.add(And(wheeY.lt(25), wheeY.gt(15)));

for (const [mushroomX, mushroomY] of mushrooms) {
    solver.add(And(mushroomX.ge(0), mushroomX.le(30)));
    solver.add(And(mushroomY.ge(0), mushroomY.le(30)));

    // Keep mushrooms outside of fence
    solver.add(Or(
        mushroomX.lt(5),
        mushroomX.gt(10),
        mushroomY.lt(15),
        mushroomY.gt(25)
    ));
    // No mushrooms at the wheelbarrow coordinates
    solver.add(Or(
        mushroomX.eq(wheeX),
        mushroomY.eq(wheeY)
    ));
}

// Every mushroom coordinate must be unique
for (let i = 0; i < mushrooms.length; i++) {
    for (let j = i + 1; j < mushrooms.length; j++) {
        solver.add(Or(
            mushrooms[i][0].neq(mushrooms[j][0]),
            mushrooms[i][1].neq(mushrooms[j][1])
        ));
    }
}

if (await solver.check() === "sat") {
    let model = solver.model();
    const wheelbarrowX = parseInt(model.eval(wheeX).toString());
    const wheelbarrowY = parseInt(model.eval(wheeY).toString());
    console.log(`sat. Valid coordinates for wheelbarrow: (${wheelbarrowX}, ${wheelbarrowY})`);

    for (let i = 0; i < mushrooms.length; i++) {
        const mushroomX = parseInt(model.eval(mushrooms[i][0]).toString());
        const mushroomY = parseInt(model.eval(mushrooms[i][1]).toString());
        console.log(`sat. Valid coordinates for mushroom ${i + 1}: (${mushroomX}, ${mushroomY})`);
        // Push to array, make sure previous x and y coordinates are different from each other
    }
} else {
    console.log("unsat. Could not find a valid value. \n");
}
