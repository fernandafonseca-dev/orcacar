# 🚗 OrçaCar

Website for an auto repair shop. Visitors explore a 3D car, find the part they need and ask for a quote or an appointment.

🔗 **Preview:** [orcacar-previa.netlify.app](https://orcacar-previa.netlify.app/)

![Home page with a 3D car](docs/home.jpg)

## ✨ Features

- 3D car that changes as the visitor scrolls
- 3D parts showcase with common symptoms and a quote button
- Appointment form with service, day and time, confirmed through WhatsApp
- Parts catalog, service list and frequently asked questions
- Light and dark modes

![3D parts showcase](docs/parts.jpg)

## 🛠️ Technologies

<img src="https://skillicons.dev/icons?i=react,nextjs,ts,tailwind,threejs,supabase,netlify" height="40" alt="react, nextjs, ts, tailwind, threejs, supabase, netlify">

React · Next.js · TypeScript · Tailwind CSS · Three.js · Supabase · Netlify

## 🚀 How to run

You need [Node.js](https://nodejs.org/) 20 or later and a [Supabase](https://supabase.com/) project.

```bash
npm install
cp .env.local.example .env.local
```

Fill in `.env.local` with your own keys, then run `supabase/schema.sql` and the files in `supabase/migrations/` in the Supabase SQL editor. Start the application:

```bash
npm run dev
```

Open `http://localhost:3000`.

## 📫 Contact

**Want a website for your business?** [Email](mailto:fernandafonseca.fatec@gmail.com) · [LinkedIn](https://www.linkedin.com/in/fernanda-fonseca-37b9893b6/) · [Portfolio](https://fatec-jacarei-dsm-portfolio.github.io/ra2581392613004/)
