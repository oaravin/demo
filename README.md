# Jules - Your Autonomous Coding Partner

This project is a landing page for **Jules**, an AI-powered autonomous coding agent.

## Project Structure

- `index.html`: The main landing page.
- `script.js`: Client-side logic for smooth scrolling.
- `style.css`: Styles for the landing page.
- `Dockerfile`: Configuration to serve the static files using Nginx.
- `vercel.json`: Configuration for Vercel deployment.

## Getting Started

### Local Development

You can run this project locally using a simple HTTP server. For example, if you have Python installed:

```bash
python3 -m http.server 3000
```

Then open your browser at `http://localhost:3000`.

### Docker

To build and run the project using Docker:

```bash
docker build -t jules-landing-page .
docker run -p 8080:80 jules-landing-page
```

The site will be available at `http://localhost:8080`.

### Deployment on Render

This project is configured to be deployed as a Docker Web Service on Render. Ensure that the `Dockerfile` is present in the root directory.
