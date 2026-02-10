const express = require('express');
const axios = require('axios'); // Added for Task 10-13
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!isValid(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registred. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  res.send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  res.send(books[isbn]);
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  let booksbyauthor = [];
  let isbns = Object.keys(books);
  isbns.forEach((isbn) => {
    if (books[isbn]["author"] === author) {
      booksbyauthor.push(books[isbn]);
    }
  });
  res.send(JSON.stringify(booksbyauthor, null, 4));
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  let booksbytitle = [];
  let isbns = Object.keys(books);
  isbns.forEach((isbn) => {
    if (books[isbn]["title"] === title) {
      booksbytitle.push(books[isbn]);
    }
  });
  res.send(JSON.stringify(booksbytitle, null, 4));
});

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  res.send(books[isbn].reviews);
});

// Task 10: Get the list of books available in the shop using Promise callbacks or async-await with Axios
function getBookList() {
  return new Promise((resolve, reject) => {
    resolve(books);
  })
}

// Task 11: Get book details based on ISBN using Promise callbacks or async-await with Axios
function getFromISBN(isbn) {
  let book_ = books[isbn];
  return new Promise((resolve, reject) => {
    if (book_) {
      resolve(book_);
    } else {
      reject("Unable to find book!");
    }
  })
}

// Task 12: Get book details based on Author using Promise callbacks or async-await with Axios
function getFromAuthor(author) {
  let output = [];
  return new Promise((resolve, reject) => {
    for (var isbn in books) {
      let book_ = books[isbn];
      if (book_.author === author) {
        output.push(book_);
      }
    }
    if (output.length > 0) {
      resolve(output);
    } else {
      reject("No books found by this author");
    }
  })
}

// Task 13: Get book details based on Title using Promise callbacks or async-await with Axios
function getFromTitle(title) {
  let output = [];
  return new Promise((resolve, reject) => {
    for (var isbn in books) {
      let book_ = books[isbn];
      if (book_.title === title) {
        output.push(book_);
      }
    }
    if (output.length > 0) {
      resolve(output);
    } else {
      reject("No books found with this title");
    }
  })
}

public_users.get('/async', function (req, res) {
  getBookList().then(
    (bookList) => res.send(JSON.stringify(bookList, null, 4)),
    (error) => res.status(500).json({ message: "Error fetching book list" })
  );
});

public_users.get('/async/isbn/:isbn', function (req, res) {
  getFromISBN(req.params.isbn)
    .then(
      result => res.send(result),
      error => res.status(404).json({ message: error })
    );
});

public_users.get('/async/author/:author', function (req, res) {
  getFromAuthor(req.params.author)
    .then(
      result => res.send(JSON.stringify(result, null, 4)),
      error => res.status(404).json({ message: error })
    );
});

public_users.get('/async/title/:title', function (req, res) {
  getFromTitle(req.params.title)
    .then(
      result => res.send(JSON.stringify(result, null, 4)),
      error => res.status(404).json({ message: error })
    );
});

module.exports.general = public_users;
