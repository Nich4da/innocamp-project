# InnoCamp Events

A web app for posting and joining campus events. Students sign up, post an event with a poster image, browse every event, join the ones they like, and see their posted and joined events on their profile.

## Features

- Sign up and log in (session cookie)
- Profile page with avatar upload
- Post an event: topic, details, university, faculty and a poster image
- Event list and event detail pages
- Join an event (one join per person), see joined and posted events on the profile

## Tech

Node.js · Express · MySQL · Multer (image uploads) · express-session · HTML/CSS/JavaScript

## Run it locally

1. Create the database:

   ```bash
   mysql -u root -p < schema.sql
   ```

2. Install packages:

   ```bash
   npm install
   ```

3. Set the database login. Copy `.env.example` to `.env`, fill it in, then start (Node 20.6+):

   ```bash
   npm run start:env
   ```

   Or start with the defaults (`localhost`, database `final`): `npm start`

4. Open http://localhost:3001

## Project structure

```
server.js        Express server: auth, uploads, event and profile routes
schema.sql       MySQL tables: users, events, event_members
public/          Pages (login, event, event-detail, post, profile), CSS and JS
pic/             Sample event posters
uploads/         Images people upload while the app runs (not committed)
```
