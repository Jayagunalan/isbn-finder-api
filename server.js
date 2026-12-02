require('dotenv').config();
const express = require('express');
const { ISBN } = require('isbn');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to ISBN Finder API',
        endpoint: '/api/books/isbn/:isbn'
    });
});

// Find book using ISBN
app.get('/api/books/isbn/:isbn', async (req, res, next) => {
    try {
        // Get ISBN from request parameters
        const isbn = req.params.isbn.trim();

        // Validate ISBN
        const bookISBN = ISBN.parse(isbn);

        if (!bookISBN) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ISBN. Please enter a valid ISBN-10 or ISBN-13.'
            });
        }

        // Get normalized ISBN-13
        const validISBN = bookISBN.asIsbn13();

        // Fetch book details from Open Library
        const response = await fetch(
            `https://openlibrary.org/isbn/${encodeURIComponent(validISBN)}.json`
        );

        if (response.status === 404) {
            return res.status(404).json({
                success: false,
                message: 'Book not found for the given ISBN.'
            });
        }

        if (!response.ok) {
            throw new Error('Open Library service is unavailable.');
        }

        const book = await response.json();

        // Get author details
        const authors = [];

        if (book.authors && book.authors.length > 0) {
            for (const author of book.authors) {
                try {
                    const authorResponse = await fetch(
                        `https://openlibrary.org${author.key}.json`
                    );

                    if (authorResponse.ok) {
                        const authorData = await authorResponse.json();
                        authors.push(authorData.name);
                    }
                } catch (error) {
                    console.error('Author lookup failed:', error.message);
                }
            }
        }

        // Send book information
        return res.status(200).json({
            success: true,
            message: 'Book details retrieved successfully',
            data: {
                isbn: validISBN,
                title: book.title || null,
                authors: authors,
                publishers: book.publishers || [],
                publishDate: book.publish_date || null,
                numberOfPages: book.number_of_pages || null,
                subjects: book.subjects || [],
                cover: book.covers && book.covers.length > 0
                    ? `https://covers.openlibrary.org/b/id/${book.covers[0]}-L.jpg`
                    : null,
                openLibraryKey: book.key || null
            }
        });

    } catch (error) {
        next(error);
    }
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found'
    });
});

// Central error handler
app.use((err, req, res, next) => {
    console.error('Server Error:', err.message);

    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development'
            ? err.message
            : undefined
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`ISBN Finder API running at http://localhost:${PORT}`);
});
