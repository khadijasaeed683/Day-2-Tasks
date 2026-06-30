import {employees} from "./employeeData.js";

export const employeeManager={

    listEmployees(){

        return employees;

    },

    getKeys(){

        return Object.keys(employees[0]);

    },

    getValues(){

        return Object.values(employees[0]);

    },

    getEntries(){

        return Object.entries(employees[0]);

    },

    updateEmployee(){

        Object.assign(employees[0],{

            salary:120000,

            department:"AI"

        });

        return employees[0];

    },

    deepClone(){

        return structuredClone(employees[0]);

    }

};