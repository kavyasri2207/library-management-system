# Readiction - Your Digital Library

A modern library management system built with React, TypeScript, and Supabase.

## Features

- 📚 **Book Management**: Browse, search, and discover books
- 📖 **Book Previews**: Read first pages before renting/buying
- ⭐ **Rating System**: Rate and review books
- 👤 **User Authentication**: Secure user login and registration
- 🛒 **Rent & Buy**: Rent books for a period or purchase permanently
- 📚 **My Books**: Track your rented and purchased books
- 🕐 **Browsing History**: View your recently viewed books
- 🎨 **Modern UI**: Beautiful interface with Tailwind CSS
- 🔍 **Smart Search**: Find books by title, author, or genre

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Backend**: Supabase (PostgreSQL database)
- **Styling**: Tailwind CSS with shadcn/ui components
- **Build Tool**: Vite
- **Routing**: React Router
- **State Management**: React Hooks
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repository-url>
cd readiction
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Add your Supabase credentials to .env
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:8080`

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   └── admin/          # Admin-specific components
├── pages/              # Page components
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── integrations/       # External service integrations
└── assets/             # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Database Schema

The application uses Supabase with the following main tables:

- `profiles` - User profiles
- `books` - Book information
- `borrowing_records` - Rental/purchase records
- `user_ratings` - Book ratings and reviews

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the repository.
