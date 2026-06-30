/*
===========================================
calculator.js

Purpose:
Contains basic mathematical operations.

Topics Demonstrated:
✔ Function Expressions
✔ Pure Functions

Function Expression:
A function stored inside a variable.

Syntax:

const functionName = function(parameters){
    // code
}

Unlike function declarations,
these are NOT hoisted.
===========================================
*/

// Function Expression

const add = function(a, b){
    return a + b;
};

const subtract = function(a,b){
    return a - b;
};

const multiply = function(a,b){
    return a * b;
};

const divide = function(a,b){

    if(b===0)
        return "Cannot divide by zero";

    return a/b;
};

const percentage = function(value,total){
    return (value/total)*100;
};

export {
    add,
    subtract,
    multiply,
    divide,
    percentage
};