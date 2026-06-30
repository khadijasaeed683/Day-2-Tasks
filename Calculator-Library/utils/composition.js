/*
=====================================

Function Composition

Combining multiple small functions
into one large function.

Instead of writing one huge function,
we chain smaller reusable functions.

=====================================
*/

const double = x => x*2;

const square = x => x*x;


// Composition

export const doubleThenSquare = value => square(double(value));