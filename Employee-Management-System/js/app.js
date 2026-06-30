import {employeeManager} from "./employeeManager.js";

import {ceo,hr} from "./objectExamples.js";

import {print} from "./utils.js";


const output=document.getElementById("output");

document.getElementById("showEmployees").onclick=()=>{

    print(output,employeeManager.listEmployees());

};

document.getElementById("showKeys").onclick=()=>{

    print(output,employeeManager.getKeys());

};

document.getElementById("showValues").onclick=()=>{

    print(output,employeeManager.getValues());

};

document.getElementById("showEntries").onclick=()=>{

    print(output,employeeManager.getEntries());

};

document.getElementById("cloneEmployee").onclick=()=>{

    const copy=employeeManager.deepClone();

    copy.name="Clone Employee";

    print(output,copy);

};

document.getElementById("freezeDemo").onclick=()=>{

    ceo.salary=200;

    print(output,ceo);

};

document.getElementById("sealDemo").onclick=()=>{

    hr.department="Recruitment";

    hr.location="Lahore";

    print(output,hr);

};