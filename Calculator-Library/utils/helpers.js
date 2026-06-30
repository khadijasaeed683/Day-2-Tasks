/*
==================================

IIFE
Immediately Invoked Function
Expression

Runs immediately after being created.

Syntax

(function(){

})();

Mostly used before ES6 modules to
avoid polluting global scope.

==================================
*/

(function(){

    console.log("Calculator Library Loaded");

})();




/*
==================================

Impure Function

Depends on external state OR modifies
external state.

Pure functions never do this.

==================================
*/

let history=[];

export function saveHistory(operation){

    history.push(operation);

}

export function showHistory(){

    console.log(history);

}