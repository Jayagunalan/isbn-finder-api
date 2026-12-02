# ISBN Finder API

A Node.js and Express REST API that validates ISBN-10 and ISBN-13 numbers and fetches book metadata from the Open Library API.

## Features

- Validates and normalizes ISBN-10 and ISBN-13 inputs using the `isbn` package
- Retrieves book title, authors, publishers, publish date, page count, subjects, and cover image URL from Open Library
- Returns consistent JSON responses with appropriate HTTP status codes (`200`, `400`, `404`, `500`)

## Prerequisites

- **Node.js** v18 or higher (uses built-in `fetch`)
- **npm**

## Project Structure

```text
isbn-finder-api/
├── server.js          # Express server, routes, validation, and Open Library integration
├── package.json       # Project metadata and dependencies
├── package-lock.json  # Locked dependency versions
├── .env.example       # Sample environment configuration
├── .gitignore         # Ignored files and folders
└── README.md          # Project documentation
```

## Setup & Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the project root (or copy `.env.example`):
   ```env
   PORT=3000
   NODE_ENV=development
   ```

3. **Start the server:**
   ```bash
   node server.js
   ```
   The server runs at `http://localhost:3000`.

## API Endpoints

### 1. API Status
- **Method:** `GET`
- **Endpoint:** `/`
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Welcome to ISBN Finder API",
    "endpoint": "/api/books/isbn/:isbn"
  }
  ```

### 2. Get Book by ISBN
- **Method:** `GET`
- **Endpoint:** `/api/books/isbn/:isbn`
- **Example Request:**
  ```text
  GET http://localhost:3000/api/books/isbn/9780451524935
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Book details retrieved successfully",
    "data": {
      "isbn": "9780451524935",
      "title": "1984",
      "authors": [],
      "publishers": [
        "New American Library"
      ],
      "publishDate": "1961",
      "numberOfPages": null,
      "subjects": [],
      "cover": "[https://covers.openlibrary.org/b/id/15286255-L.jpg](https://covers.openlibrary.org/b/id/15286255-L.jpg)",
      "openLibraryKey": "/books/OL63235753M"
    }
  }
  ```

### Error Responses

| Status Code | Cause | Example Response |
| :--- | :--- | :--- |
| `400 Bad Request` | Invalid ISBN-10 or ISBN-13 format | `{"success": false, "message": "Invalid ISBN. Please enter a valid ISBN-10 or ISBN-13."}` |
| `404 Not Found` | Book not found in Open Library or invalid route | `{"success": false, "message": "Book not found for the given ISBN."}` |
| `500 Internal Server Error` | Upstream API or server error | `{"success": false, "message": "Internal server error"}` |