// ====================================================================
// GOAL MANAGEMENT SYSTEM - Beginner Friendly Version
// This helps users save money by tracking their savings goals
// ====================================================================

// Simple database to store all goals (in real apps, this would be a real database)
let goalsDatabase = [];

// ====================================================================
// FUNCTION 1: Create a New Goal
// This function lets users create a new savings goal
// ====================================================================
function createNewGoal(userId, goalName, targetAmount, targetDate) {
    // Step 1: Check if the target amount is valid (must be more than $0)
    if (targetAmount <= 0) {
        return { error: "Target amount must be greater than zero." };
    }
    
    // Step 2: Check if the target date is in the future
    let today = new Date();
    if (new Date(targetDate) <= today) {
        return { error: "Target date must be in the future." };
    }
    
    // Step 3: Check if user already has a goal with this name
    if (goalExists(userId, goalName)) {
        return { error: "Goal with this name already exists." };
    }
    
    // Step 4: Create the new goal object
    let newGoal = {
        userId: userId,
        name: goalName,
        targetAmount: targetAmount,
        targetDate: targetDate,
        amountSaved: 0,  // Start with $0 saved
        status: "active",
        createdDate: new Date()
    };
    
    // Step 5: Save the goal to our database
    goalsDatabase.push(newGoal);
    
    // Step 6: Return success message
    return { success: `Goal '${goalName}' created successfully!` };
}

// ====================================================================
// FUNCTION 2: Add Money to a Goal
// This function lets users deposit money into their savings goal
// ====================================================================
function updateSavingsProgress(userId, goalName, depositAmount) {
    // Step 1: Check if deposit amount is valid
    if (depositAmount <= 0) {
        return { error: "Deposit amount must be greater than zero." };
    }
    
    // Step 2: Find the goal in our database
    let goal = findGoal(userId, goalName);
    
    // Step 3: If goal doesn't exist, return error
    if (!goal) {
        return { error: `Goal '${goalName}' not found.` };
    }
    
    // Step 4: Add the deposit to the saved amount
    goal.amountSaved = goal.amountSaved + depositAmount;
    
    // Step 5: Check if goal is now completed
    if (goal.amountSaved >= goal.targetAmount) {
        goal.status = "completed";
        goal.completedDate = new Date();
    }
    
    // Step 6: Calculate progress percentage
    let progressPercent = (goal.amountSaved / goal.targetAmount) * 100;
    
    // Step 7: Return success message with progress
    return {
        success: `Added $${depositAmount}. Progress: ${progressPercent.toFixed(1)}% ($${goal.amountSaved}/$${goal.targetAmount})`
    };
}

// ====================================================================
// FUNCTION 3: Check Goal Status
// This function shows how much progress has been made on a goal
// ====================================================================
function checkGoalStatus(userId, goalName) {
    // Step 1: Find the goal
    let goal = findGoal(userId, goalName);
    
    // Step 2: If goal doesn't exist, return error
    if (!goal) {
        return { error: "Goal not found." };
    }
    
    // Step 3: Calculate how much money is still needed
    let remaining = goal.targetAmount - goal.amountSaved;
    
    // Step 4: Calculate progress percentage
    let progressPercent = (goal.amountSaved / goal.targetAmount) * 100;
    
    // Step 5: Calculate days remaining
    let today = new Date();
    let targetDate = new Date(goal.targetDate);
    let daysRemaining = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
    
    // Step 6: Return appropriate message
    if (remaining <= 0) {
        return { status: `🎉 Goal Completed! You saved $${goal.amountSaved}` };
    } else {
        return {
            status: `Progress: ${progressPercent.toFixed(1)}% | $${remaining} remaining | ${daysRemaining} days left`
        };
    }
}

// ====================================================================
// FUNCTION 4: Send Notifications for Urgent Goals
// This function checks all goals and sends alerts for deadlines
// ====================================================================
function runDailyNotificationSystem() {
    console.log("=== Running Daily Notification Check ===");
    
    let today = new Date();
    let notificationsSent = 0;
    
    // Step 1: Loop through all goals in the database
    for (let i = 0; i < goalsDatabase.length; i++) {
        let goal = goalsDatabase[i];
        
        // Step 2: Only check active goals
        if (goal.status === "active") {
            // Step 3: Calculate days until deadline
            let targetDate = new Date(goal.targetDate);
            let daysRemaining = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
            
            // Step 4: Check if deadline is within 7 days
            if (daysRemaining > 0 && daysRemaining <= 7) {
                // Step 5: Check if goal is not yet met
                if (goal.amountSaved < goal.targetAmount) {
                    let amountNeeded = goal.targetAmount - goal.amountSaved;
                    let progressPercent = (goal.amountSaved / goal.targetAmount) * 100;
                    
                    // Step 6: Create and send notification
                    let message = `⚠️ DEADLINE ALERT: Your goal '${goal.name}' expires in ${daysRemaining} days! Progress: ${progressPercent.toFixed(1)}% | Still need: $${amountNeeded}`;
                    
                    sendNotification(goal.userId, message);
                    notificationsSent++;
                }
            }
        }
    }
    
    console.log(`Daily notifications completed. Sent: ${notificationsSent} alerts.`);
}

// ====================================================================
// HELPER FUNCTIONS
// These are small functions that help the main functions work
// ====================================================================

// Helper 1: Check if a goal exists
function goalExists(userId, goalName) {
    for (let i = 0; i < goalsDatabase.length; i++) {
        if (goalsDatabase[i].userId === userId && goalsDatabase[i].name === goalName) {
            return true;
        }
    }
    return false;
}

// Helper 2: Find a specific goal
function findGoal(userId, goalName) {
    for (let i = 0; i < goalsDatabase.length; i++) {
        if (goalsDatabase[i].userId === userId && goalsDatabase[i].name === goalName) {
            return goalsDatabase[i];
        }
    }
    return null;
}

// Helper 3: Send a notification to a user
function sendNotification(userId, message) {
    console.log(`[NOTIFICATION to ${userId}]: ${message}`);
}

// ====================================================================
// TESTING THE SYSTEM
// Let's test all the functions to make sure they work!
// ====================================================================

console.log("=== Goal Management System Test ===\n");

// Test 1: Create a new goal
console.log("Test 1: Creating a vacation fund goal");
let result1 = createNewGoal("user123", "Vacation Fund", 5000, "2025-12-25");
console.log(result1);

// Test 2: Add money to the goal
console.log("\nTest 2: Adding $1000 to vacation fund");
let result2 = updateSavingsProgress("user123", "Vacation Fund", 1000);
console.log(result2);

// Test 3: Check the goal status
console.log("\nTest 3: Checking vacation fund status");
let result3 = checkGoalStatus("user123", "Vacation Fund");
console.log(result3);

// Test 4: Create an urgent goal (deadline in 5 days)
console.log("\nTest 4: Creating an urgent emergency fund goal");
let futureDate = new Date();
futureDate.setDate(futureDate.getDate() + 5);
let result4 = createNewGoal("user123", "Emergency Fund", 2000, futureDate.toISOString().split('T')[0]);
console.log(result4);

// Test 5: Add some money to urgent goal
console.log("\nTest 5: Adding $500 to emergency fund");
let result5 = updateSavingsProgress("user123", "Emergency Fund", 500);
console.log(result5);

// Test 6: Run the notification system
console.log("\nTest 6: Running daily notification system");
runDailyNotificationSystem();

// Test 7: Try to create a duplicate goal (should fail)
console.log("\nTest 7: Trying to create duplicate goal (should fail)");
let result7 = createNewGoal("user123", "Vacation Fund", 3000, "2026-01-01");
console.log(result7);

// Test 8: Try invalid deposit (should fail)
console.log("\nTest 8: Trying to deposit $0 (should fail)");
let result8 = updateSavingsProgress("user123", "Vacation Fund", 0);
console.log(result8);

console.log("\n=== All Tests Complete! ===");
