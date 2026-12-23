
const {
  connectTestDB,
  disconnectTestDB,
} = require("./testDatabase");

const checkTestDatabase = async () => {
  try {
    const connection = await connectTestDB();

    console.log(
      "Connected Database:",
      connection.name
    );
  } catch (error) {
    console.error(
      "Test Database Connection Failed:",
      error.message
    );

    process.exitCode = 1;
  } finally {
    try {
      await disconnectTestDB();
    } catch (error) {
      console.error(
        "Test Database Disconnection Failed:",
        error.message
      );

      process.exitCode = 1;
    }
  }
};

checkTestDatabase();
