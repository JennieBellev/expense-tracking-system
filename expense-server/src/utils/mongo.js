/**
 * Title: mongo.js
 * Author: Marcellino Modesto
 * Description: Handles MongoDB database connections and operations.
 */

'use strict';

const { MongoClient } = require('mongodb');
const config = require('./config');

const mongo = async (operations, next) => {
  let client;

  try {
    client = new MongoClient(config.dbUrl);

    await client.connect();

    const db = client.db(config.dbname);

    await operations(db);

  } catch (err) {
    console.error('MongoDB Error:', err.message);

    const error = new Error('Error connecting to database');
    error.status = 500;

    next(error);

  } finally {
    if (client) {
      await client.close();
    }
  }
};

module.exports = { mongo };
