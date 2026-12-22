// Function to calculate Price

function calculateTotal(price: number, quantity: number): number {
    return price * quantity;
}

console.log(calculateTotal(5000, 3));




interface Student {
    name: string;
    age: number;
    course: string;
    isActive: boolean;
}

let student1: Student = {
    name: "Saleh",
    age: 22,
    course: "Computer Science",
    isActive: true
};

console.log(student1.name);
console.log(student1.course);


type Product = {
    id: number;
    name: string;
    price: number;
    inStock: boolean;
};

let laptop: Product = {
    id: 1,
    name: "HP Laptop",
    price: 450000,
    inStock: true
};

console.log(laptop);


let accountBalance: number = 50000;

function withdraw(amount: number): number {

    if (amount > accountBalance) {
        console.log("Insufficient balance");
        return accountBalance;
    }

    accountBalance -= amount;

    console.log("Withdrawal successful");

    return accountBalance;
}

withdraw(10000);

console.log("Remaining balance:", accountBalance);


function checkResult(score: number): string {

    if (score >= 70) {
        return "Excellent";
    } else if (score >= 50) {
        return "Passed";
    } else {
        return "Failed";
    }
}

console.log(checkResult(75));
console.log(checkResult(45));


