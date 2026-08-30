# CodeAlpha Data Redundancy Removal System

## Project Description

The Data Redundancy Removal System is a web-based application developed for CodeAlpha Internship Task 1.

The system identifies duplicate, unique, and invalid data. It validates new records against existing records and prevents duplicate data from being added to the database.

## Features

- Add new data records
- Validate new records
- Detect duplicate/redundant data
- Identify invalid or false-positive data
- Store unique and verified records
- Prevent duplicate records
- View existing records
- View classification results
- View validation reports
- View system status
- Connect with Aiven MySQL database

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- MySQL
- Aiven Cloud Database

## Project Structure

- `index.html` - Main dashboard
- `add-data.html` - Add new data
- `classification.html` - Data classification
- `cleaning.html` - Data cleaning
- `records.html` - View records
- `validation.html` - Data validation
- `status.html` - System status
- `server.js` - Backend server
- JavaScript files - Application functionality
- `style.css` - Application styling

## How It Works

1. User enters new data.
2. The system validates the data.
3. New data is compared with existing records.
4. Duplicate data is identified as redundant.
5. Invalid data is classified appropriately.
6. Unique and verified data is stored in the database.
7. Validation and classification results can be viewed through the dashboard.

## Database

The project uses an Aiven MySQL database for storing and validating records.

Database credentials are stored securely in an environment file and are not included in this repository.

## Internship

**Organization:** CodeAlpha  
**Task:** Task 1 - Data Redundancy Removal System

## Author

**Haseen Ullah**
