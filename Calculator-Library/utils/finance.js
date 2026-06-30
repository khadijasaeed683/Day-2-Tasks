/*
=====================================
finance.js

Topics:
✔ Closures
✔ Lexical Scope
✔ Currying

Closure:
A function remembers variables from its outer function even after the
outer function finishes execution.

Lexical Scope:
Inner functions can access variables
defined in their parent scope.

Currying:
Breaking a function with multiple
parameters into multiple functions.

Example:

sum(5)(10)

instead of

sum(5,10)
=====================================
*/


// Closure Example

export function createTaxCalculator(taxRate){

    // taxRate exists in outer scope

    return function(amount){

        // Inner function remembers taxRate

        return amount + amount * taxRate;
    }

}



// Currying Example

export const discountCalculator =
    discount =>
        amount =>
            amount - amount * discount;