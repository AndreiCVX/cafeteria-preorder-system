// Runs before every test file. Stops the suite if it could touch the development database.
if (process.env.DB_NAME !== 'cafeteria_preorder_test') {
  throw new Error('Tests must use cafeteria_preorder_test, not ' + process.env.DB_NAME + '. Check .env.test.');
}
