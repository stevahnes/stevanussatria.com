---
layout: home
title: "Bookshelf"
description: "Explore Stevanus Satria's PM Diet: books, podcasts, and articles shaping product thinking and execution."
keywords: "Stevanus Satria, bookshelf, PM Diet, product management books, product podcasts, product articles"
author: "Stevanus Satria"
head:
  - - meta
    - property: og:title
      content: "Bookshelf"
  - - meta
    - property: og:description
      content: "Explore Stevanus Satria's PM Diet: books, podcasts, and articles shaping product thinking and execution."
  - - meta
    - property: og:type
      content: website
  - - meta
    - name: twitter:title
      content: "Bookshelf"
  - - meta
    - name: twitter:description
      content: "Explore Stevanus Satria's PM Diet: books, podcasts, and articles shaping product thinking and execution."
  - - meta
    - name: twitter:card
      content: summary_large_image
---

<script setup lang="ts">
const bookshelfData = [
  {
    "id": "book-rich-dad-poor-dad",
    "type": "book",
    "title": "Rich Dad Poor Dad",
    "authorOrHost": "Robert Kiyosaki",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Rich+Dad+Poor+Dad",
    "coverImage": "/bookshelf/book-rich-dad-poor-dad.webp"
  },
  {
    "id": "book-when-breath-becomes-air",
    "type": "book",
    "title": "When Breath Becomes Air",
    "authorOrHost": "Paul Kalanithi",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=When+Breath+Becomes+Air",
    "coverImage": "/bookshelf/book-when-breath-becomes-air.webp"
  },
  {
    "id": "book-a-promised-land",
    "type": "book",
    "title": "A Promised Land",
    "authorOrHost": "Barack Obama",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=A+Promised+Land",
    "coverImage": "/bookshelf/book-a-promised-land.webp"
  },
  {
    "id": "book-untamed",
    "type": "book",
    "title": "Untamed",
    "authorOrHost": "Glennon Doyle",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Untamed+Glennon+Doyle",
    "coverImage": "/bookshelf/book-untamed.webp"
  },
  {
    "id": "book-scrum-art-of-doing-twice",
    "type": "book",
    "title": "Scrum: The Art of Doing Twice the Work in Half the Time",
    "authorOrHost": "Jeff Sutherland",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Scrum+Jeff+Sutherland",
    "coverImage": "/bookshelf/book-scrum-art-of-doing-twice.webp"
  },
  {
    "id": "book-journey-of-ibn-fattouma",
    "type": "book",
    "title": "The Journey of Ibn Fattouma",
    "authorOrHost": "Naguib Mahfouz",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Journey+of+Ibn+Fattouma",
    "coverImage": "/bookshelf/book-journey-of-ibn-fattouma.webp"
  },
  {
    "id": "book-marley-and-me",
    "type": "book",
    "title": "Marley & Me",
    "authorOrHost": "John Grogan",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Marley+and+Me",
    "coverImage": "/bookshelf/book-marley-and-me.webp"
  },
  {
    "id": "book-percy-jackson-series",
    "type": "book",
    "title": "Percy Jackson and the Olympians (Series)",
    "authorOrHost": "Rick Riordan",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Percy+Jackson+and+the+Olympians",
    "coverImage": "/bookshelf/book-percy-jackson-series.webp"
  },
  {
    "id": "book-have-a-little-faith",
    "type": "book",
    "title": "Have a Little Faith",
    "authorOrHost": "Mitch Albom",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Have+a+Little+Faith",
    "coverImage": "/bookshelf/book-have-a-little-faith.webp"
  },
  {
    "id": "book-tis-a-memoir",
    "type": "book",
    "title": "'Tis: A Memoir",
    "authorOrHost": "Frank McCourt",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Tis+A+Memoir+Frank+McCourt",
    "coverImage": "/bookshelf/book-tis-a-memoir.webp"
  },
  {
    "id": "book-tuesdays-with-morrie",
    "type": "book",
    "title": "Tuesdays with Morrie",
    "authorOrHost": "Mitch Albom",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Tuesdays+with+Morrie",
    "coverImage": "/bookshelf/book-tuesdays-with-morrie.webp"
  },
  {
    "id": "book-the-little-prince",
    "type": "book",
    "title": "The Little Prince",
    "authorOrHost": "Antoine de Saint-Exupery",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Little+Prince",
    "coverImage": "/bookshelf/book-the-little-prince.webp"
  },
  {
    "id": "book-discourse-method-meditations",
    "type": "book",
    "title": "Discourse on Method and Meditations",
    "authorOrHost": "Rene Descartes",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Discourse+on+Method+Meditations",
    "coverImage": "/bookshelf/book-discourse-method-meditations.webp"
  },
  {
    "id": "book-five-people-you-meet-in-heaven",
    "type": "book",
    "title": "The Five People You Meet in Heaven",
    "authorOrHost": "Mitch Albom",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Five+People+You+Meet+in+Heaven",
    "coverImage": "/bookshelf/book-five-people-you-meet-in-heaven.webp"
  },
  {
    "id": "book-hunger-games-trilogy",
    "type": "book",
    "title": "The Hunger Games Trilogy",
    "authorOrHost": "Suzanne Collins",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Hunger+Games+Trilogy",
    "coverImage": "/bookshelf/book-hunger-games-trilogy.webp"
  },
  {
    "id": "book-angelas-ashes",
    "type": "book",
    "title": "Angela's Ashes",
    "authorOrHost": "Frank McCourt",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Angela%27s+Ashes",
    "coverImage": "/bookshelf/book-angelas-ashes.webp"
  },
  {
    "id": "book-candide",
    "type": "book",
    "title": "Candide",
    "authorOrHost": "Voltaire",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Candide+Voltaire",
    "coverImage": "/bookshelf/book-candide.webp"
  },
  {
    "id": "book-for-one-more-day",
    "type": "book",
    "title": "For One More Day",
    "authorOrHost": "Mitch Albom",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=For+One+More+Day",
    "coverImage": "/bookshelf/book-for-one-more-day.webp"
  },
  {
    "id": "book-the-alchemist",
    "type": "book",
    "title": "The Alchemist",
    "authorOrHost": "Paulo Coelho",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Alchemist+Paulo+Coelho",
    "coverImage": "/bookshelf/book-the-alchemist.webp"
  },
  {
    "id": "book-battle-hymn-of-the-tiger-mother",
    "type": "book",
    "title": "Battle Hymn of the Tiger Mother",
    "authorOrHost": "Amy Chua",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=Battle+Hymn+of+the+Tiger+Mother",
    "coverImage": "/bookshelf/book-battle-hymn-of-the-tiger-mother.webp"
  },
  {
    "id": "book-charlie-chan-hock-chye",
    "type": "book",
    "title": "The Art of Charlie Chan Hock Chye",
    "authorOrHost": "Sonny Liew",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Art+of+Charlie+Chan+Hock+Chye",
    "coverImage": "/bookshelf/book-charlie-chan-hock-chye.webp"
  },
  {
    "id": "book-the-trolley-problem",
    "type": "book",
    "title": "The Trolley Problem, or Would You Throw the Fat Guy Off the Bridge?",
    "authorOrHost": "Thomas Cathcart and Daniel Klein",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Trolley+Problem+Cathcart",
    "coverImage": "/bookshelf/book-the-trolley-problem.webp"
  },
  {
    "id": "book-first-phone-call-from-heaven",
    "type": "book",
    "title": "The First Phone Call from Heaven",
    "authorOrHost": "Mitch Albom",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+First+Phone+Call+from+Heaven",
    "coverImage": "/bookshelf/book-first-phone-call-from-heaven.webp"
  },
  {
    "id": "book-magic-strings-of-frankie-presto",
    "type": "book",
    "title": "The Magic Strings of Frankie Presto",
    "authorOrHost": "Mitch Albom",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Magic+Strings+of+Frankie+Presto",
    "coverImage": "/bookshelf/book-magic-strings-of-frankie-presto.webp"
  },
  {
    "id": "book-next-person-you-meet-in-heaven",
    "type": "book",
    "title": "The Next Person You Meet in Heaven",
    "authorOrHost": "Mitch Albom",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Next+Person+You+Meet+in+Heaven",
    "coverImage": "/bookshelf/book-next-person-you-meet-in-heaven.webp"
  },
  {
    "id": "book-heroes-of-olympus-series",
    "type": "book",
    "title": "The Heroes of Olympus (Series)",
    "authorOrHost": "Rick Riordan",
    "status": "completed",
    "link": "https://www.goodreads.com/search?q=The+Heroes+of+Olympus",
    "coverImage": "/bookshelf/book-heroes-of-olympus-series.webp"
  },
  {
    "id": "podcast-doac-ryan-holiday",
    "type": "podcast",
    "title": "The Discipline Expert - Ryan Holiday",
    "authorOrHost": "The Diary of a CEO with Steven Bartlett",
    "status": "completed",
    "link": "https://www.youtube.com/results?search_query=diary+of+a+ceo+ryan+holiday",
    "coverImage": "/bookshelf/podcast-doac-ryan-holiday.webp"
  },
  {
    "id": "podcast-doac-anna-lembke-dopamine",
    "type": "podcast",
    "title": "The Dopamine Expert (Anna Lembke)",
    "authorOrHost": "The Diary of a CEO with Steven Bartlett",
    "status": "completed",
    "link": "https://www.youtube.com/results?search_query=diary+of+a+ceo+anna+lembke+dopamine",
    "coverImage": "/bookshelf/podcast-doac-anna-lembke-dopamine.webp"
  },
  {
    "id": "podcast-doac-morgan-housel-savings",
    "type": "podcast",
    "title": "The Savings Expert (Morgan Housel)",
    "authorOrHost": "The Diary of a CEO with Steven Bartlett",
    "status": "completed",
    "link": "https://www.youtube.com/results?search_query=diary+of+a+ceo+morgan+housel",
    "coverImage": "/bookshelf/podcast-doac-morgan-housel-savings.webp"
  },
  {
    "id": "podcast-potterless",
    "type": "podcast",
    "title": "Potterless",
    "authorOrHost": "Mike Schubert",
    "status": "completed",
    "link": "https://open.spotify.com/show/5u9XwKfA8s0KTL6Z7N8Q6m",
    "coverImage": "/bookshelf/podcast-potterless.webp"
  },
  {
    "id": "podcast-ai-daily-brief",
    "type": "podcast",
    "title": "The AI Daily Brief",
    "authorOrHost": "NLW",
    "status": "paused",
    "link": "https://open.spotify.com/show/4Yh6P6nQ2I6f8NQjXk8qFQ",
    "coverImage": "/bookshelf/podcast-ai-daily-brief.webp"
  },
  {
    "id": "podcast-start-here",
    "type": "podcast",
    "title": "Start Here",
    "authorOrHost": "ABC News",
    "status": "paused",
    "link": "https://open.spotify.com/show/2T7j0S8mLqf6Sk8y7D1v5K",
    "coverImage": "/bookshelf/podcast-start-here.webp"
  },
  {
    "id": "podcast-today-in-focus",
    "type": "podcast",
    "title": "Today in Focus",
    "authorOrHost": "The Guardian",
    "status": "paused",
    "link": "https://open.spotify.com/show/4vQfD7DkQxVYwVj5X2kG1f",
    "coverImage": "/bookshelf/podcast-today-in-focus.webp"
  },
  {
    "id": "movie-memento",
    "type": "movie",
    "title": "Memento",
    "authorOrHost": "Christopher Nolan",
    "status": "completed",
    "link": "https://www.google.com/search?q=Memento+movie",
    "coverImage": "/bookshelf/movie-memento.webp"
  },
  {
    "id": "movie-inception",
    "type": "movie",
    "title": "Inception",
    "authorOrHost": "Christopher Nolan",
    "status": "completed",
    "link": "https://www.google.com/search?q=Inception+movie",
    "coverImage": "/bookshelf/movie-inception.webp"
  },
  {
    "id": "movie-f1",
    "type": "movie",
    "title": "F1",
    "authorOrHost": "Joseph Kosinski",
    "status": "completed",
    "link": "https://www.google.com/search?q=F1+movie",
    "coverImage": "/bookshelf/movie-f1.webp"
  },
  {
    "id": "movie-minority-report",
    "type": "movie",
    "title": "Minority Report",
    "authorOrHost": "Steven Spielberg",
    "status": "completed",
    "link": "https://www.google.com/search?q=Minority+Report+movie",
    "coverImage": "/bookshelf/movie-minority-report.webp"
  },
  {
    "id": "show-how-i-met-your-mother",
    "type": "show",
    "title": "How I Met Your Mother",
    "authorOrHost": "Carter Bays & Craig Thomas",
    "status": "completed",
    "link": "https://www.google.com/search?q=How+I+Met+Your+Mother",
    "coverImage": "/bookshelf/show-how-i-met-your-mother.webp"
  },
  {
    "id": "show-the-good-place",
    "type": "show",
    "title": "The Good Place",
    "authorOrHost": "Michael Schur",
    "status": "completed",
    "link": "https://www.google.com/search?q=The+Good+Place",
    "coverImage": "/bookshelf/show-the-good-place.webp"
  },
  {
    "id": "show-the-residence",
    "type": "show",
    "title": "The Residence",
    "authorOrHost": "Paul William Davies",
    "status": "completed",
    "link": "https://www.google.com/search?q=The+Residence+Netflix",
    "coverImage": "/bookshelf/show-the-residence.webp"
  },
  {
    "id": "podcast-p1-matt-and-tommy",
    "type": "podcast",
    "title": "P1 with Matt & Tommy",
    "authorOrHost": "Matt Gallagher and Tommy Bellingham",
    "status": "consuming",
    "link": "https://open.spotify.com/show/5uHk6u9wQm2uYj8h7N5F7G",
    "coverImage": "/bookshelf/podcast-p1-matt-and-tommy.webp"
  },
  {
    "id": "podcast-the-newest-olympian",
    "type": "podcast",
    "title": "The Newest Olympian",
    "authorOrHost": "Mike Schubert",
    "status": "consuming",
    "link": "https://open.spotify.com/show/1wU7Vd3Jwq1M6Wm4w3hL7r",
    "coverImage": "/bookshelf/podcast-the-newest-olympian.webp"
  },
  {
    "id": "book-project-hail-mary",
    "type": "book",
    "title": "Project Hail Mary",
    "authorOrHost": "Andy Weir",
    "status": "consuming",
    "link": "https://www.goodreads.com/search?q=Project+Hail+Mary",
    "coverImage": "/bookshelf/book-project-hail-mary.webp"
  }
];

import { defineAsyncComponent } from "vue";
const Bookshelf = defineAsyncComponent(() => import("./components/Bookshelf.vue"));
</script>

<Bookshelf :items="bookshelfData" />
