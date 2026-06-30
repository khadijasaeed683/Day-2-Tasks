/*
====================================

higherOrder.js

Topics:
✔ Callback Functions
✔ Higher Order Functions

Callback Function:
A function passed as an argument.

Higher Order Function:
A function that accepts another
function OR returns another function.

====================================
*/


// Higher Order Function

export function calculate(a,b,operation){

    // operation is callback

    return operation(a,b);

}



// Callback Functions

export function square(number){

    return number*number;

}

export function cube(number){

    return number*number*number;

}



// Another Higher Order Function

export function processNumber(number,callback){

    return callback(number);

}