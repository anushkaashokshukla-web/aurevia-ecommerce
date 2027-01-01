const { seedDatabase } = require("./seed");
const { closeDb } = require("../config/database");

seedDatabase();
closeDb();
