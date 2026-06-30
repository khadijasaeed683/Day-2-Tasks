import {
    add,
    subtract,
    multiply,
    divide,
    percentage
} from "./utils/calculator.js";

import {
    createTaxCalculator,
    discountCalculator
} from "./utils/finance.js";

import {calculateBMI} from "./utils/health.js";

import {convertCurrency} from "./utils/currency.js";

import {
    calculate,
    processNumber,
    square,
    cube
} from "./utils/higherOrder.js";

import {doubleThenSquare} from "./utils/composition.js";

import {
    saveHistory,
    showHistory
} from "./utils/helpers.js";



console.log("====== BASIC CALCULATOR ======");

console.log(add(10,20));
console.log(subtract(30,10));
console.log(multiply(4,5));
console.log(divide(20,4));
console.log(percentage(80,100));



console.log("\n====== HIGHER ORDER FUNCTION ======");

console.log(calculate(10,20,add));

console.log(calculate(50,20,subtract));



console.log("\n====== CALLBACK ======");

console.log(processNumber(5,square));

console.log(processNumber(5,cube));



console.log("\n====== CLOSURE ======");

const pakistanTax=createTaxCalculator(0.18);

console.log(pakistanTax(5000));



console.log("\n====== CURRYING ======");

const studentDiscount=discountCalculator(0.20);

console.log(studentDiscount(2000));



console.log("\n====== BMI ======");

console.log(calculateBMI(65,1.70));



console.log("\n====== CURRENCY ======");

console.log(convertCurrency(100,285));



console.log("\n====== FUNCTION COMPOSITION ======");

console.log(doubleThenSquare(5));



console.log("\n====== IMPURE FUNCTION ======");

saveHistory("Addition");

saveHistory("Division");

showHistory();