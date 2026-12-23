// Function to calculate Price
console.log("");
console.log("Function to calculate Price:");
function calculateTotal(price, quantity) {
    return price * quantity;
}
console.log(calculateTotal(5000, 3));
//console.log(calculateTotal(5000, "3"));
// Student Details
console.log("");
console.log("");
console.log("Program to Display Student Details:");
var student1 = {
    name: "Saleh",
    age: 22,
    course: "Computer Science",
    isActive: true
};
console.log(student1.name);
console.log(student1.course);
// ATM Function
console.log("");
console.log("");
console.log("ATM Machine Program:");
var accountBalance = 50000;
function withdraw(amount) {
    if (amount <= accountBalance) {
        accountBalance -= amount;
        console.log("Withdrawal successful");
        return accountBalance;
    }
    else {
        console.log("Insufficient balance");
        return accountBalance;
    }
}
withdraw(15000);
//withdraw("10000");
//withdraw(60000);
console.log("Remaining balance:", accountBalance);
// Result Checker Function
console.log("");
console.log("");
console.log("Result Remark Checker Program:");
function checkResult(score) {
    if (score >= 70) {
        return "Excellent";
    }
    else if (score >= 60) {
        return "Very Good";
    }
    else if (score >= 50) {
        return "Good";
    }
    else if (score >= 40) {
        return "Passed";
    }
    else {
        return "Failed";
    }
}
console.log(checkResult(75));
console.log(checkResult(45));
//console.log(checkResult("45"));
// Result Checker Function
console.log("");
console.log("");
console.log("Program to check student that passed:");
var scores = [70, 35, 60, 39, 75];
var passed = scores.filter(function (score) { return score >= 40; });
console.log(passed);
