# 🎬 Movie Booking System

A full-stack movie booking application built with React, Node.js, Express, and MongoDB. This project features user authentication, movie management, theatre management, and ticket booking functionality with a beautiful red and white theme following InfoBeans Foundation branding.

## ✨ Features

### User Features
- **User Authentication**: Register, Login, and Google OAuth integration
- **Movie Browsing**: View all available movies with search functionality
- **Movie Details**: Detailed movie information with posters and descriptions
- **Ticket Booking**: Book tickets for specific showtimes
- **Profile Management**: View booking history and user information
- **Responsive Design**: Mobile-friendly interface

### Admin Features
- **Movie Management**: Add, edit, delete movies
- **Theatre Management**: Manage theatres and screens
- **Showtime Management**: Create and manage movie showtimes
- **Booking Management**: View all bookings and user details
- **Dashboard**: Comprehensive admin dashboard with statistics

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Google Auth Library** - OAuth integration

### Frontend
- **React 19** - UI library
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **TailwindCSS** - Styling
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **Google OAuth** - Social login

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Google OAuth credentials (for social login)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Movie
   ```

2. **Backend Setup**
   ```bash
   cd Backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd ../Frontend
   npm install
   ```

4. **Environment Configuration**

   Create `.env` file in the Backend directory:
   ```env
   PORT=3000
   MONGO_URL=mongodb://localhost:27017/moviebooking
   JWT_SECRET=your_jwt_secret_key_here_make_it_very_long_and_secure
   GOOGLE_CLIENT_ID=your_google_client_id_here
   ```

   Create `.env` file in the Frontend directory:
   ```env
   VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
   ```

5. **Database Setup**
   - Make sure MongoDB is running on your system
   - The application will automatically create the database and collections

6. **Google OAuth Setup**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URIs:
     - `http://localhost:3000` (Backend)
     - `http://localhost:5173` (Frontend)

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd Backend
   npm start
   ```
   The backend will run on `http://localhost:3000`

2. **Start the Frontend Development Server**
   ```bash
   cd Frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`

3. **Access the Application**
   - Open your browser and go to `http://localhost:5173`
   - Register a new account or use Google OAuth to login

## 📁 Project Structure

```
Movie/
├── Backend/
│   ├── config/
│   │   ├── db.js          # Database connection
│   │   └── token.js       # JWT token utilities
│   ├── controllers/
│   │   ├── movieController.js
│   │   ├── userController.js
│   │   ├── theatreController.js
│   │   ├── showtimeController.js
│   │   └── bookingController.js
│   ├── middleware/
│   │   └── auth.js        # Authentication middleware
│   ├── models/
│   │   ├── user.js
│   │   ├── movie.js
│   │   ├── theatre.js
│   │   ├── showtime.js
│   │   └── booking.js
│   ├── routes/
│   │   ├── userRoute.js
│   │   ├── moviesRoute.js
│   │   ├── theatreRoute.js
│   │   ├── showtimeRoute.js
│   │   └── bookingRoute.js
│   └── app.js             # Main server file
├── Frontend/
│   ├── src/
│   │   ├── apicalls/      # API integration functions
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── redux/         # State management
│   │   └── assets/        # Static assets
│   └── public/
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /users/register` - User registration
- `POST /users/login` - User login
- `POST /users/google-login` - Google OAuth login
- `GET /users/getUser` - Get current user (protected)

### Movies
- `GET /movies` - Get all movies
- `GET /movies/:id` - Get movie by ID
- `GET /movies/search` - Search movies
- `POST /movies/add-movie` - Add movie (admin)
- `PUT /movies/:id` - Update movie (admin)
- `DELETE /movies/:id` - Delete movie (admin)

### Theatres
- `GET /theatres` - Get all theatres
- `GET /theatres/:id` - Get theatre by ID
- `GET /theatres/search` - Search theatres by city
- `POST /theatres/add-theatre` - Add theatre (admin)
- `PUT /theatres/:id` - Update theatre (admin)
- `DELETE /theatres/:id` - Delete theatre (admin)

### Showtimes
- `GET /showtimes` - Get all showtimes
- `GET /showtimes/movie` - Get showtimes by movie
- `GET /showtimes/theatre` - Get showtimes by theatre
- `POST /showtimes/add-showtime` - Add showtime (admin)
- `PUT /showtimes/:id` - Update showtime (admin)
- `DELETE /showtimes/:id` - Delete showtime (admin)

### Bookings
- `POST /bookings/create` - Create booking (user)
- `GET /bookings/my-bookings` - Get user bookings (user)
- `GET /bookings/:id` - Get booking by ID (user)
- `PUT /bookings/:id/cancel` - Cancel booking (user)
- `GET /bookings/admin/all` - Get all bookings (admin)

## 🎨 Theme & Design

The application follows the InfoBeans Foundation branding with a **red and white color scheme**:
- Primary Red: `#DC2626` (red-600)
- Secondary Red: `#B91C1C` (red-700)
- Accent Red: `#FEF2F2` (red-50)
- White backgrounds with red accents
- Modern, clean design with smooth transitions

## 🔐 Authentication & Security

- JWT-based authentication
- Password hashing with bcrypt
- Protected routes for admin functions
- Google OAuth integration
- Input validation and sanitization
- CORS configuration for cross-origin requests

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes

## 🚀 Deployment

### Backend Deployment
1. Deploy to platforms like Heroku, Railway, or DigitalOcean
2. Set up MongoDB Atlas for cloud database
3. Configure environment variables
4. Set up CORS for production domain

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or GitHub Pages
3. Configure environment variables
4. Update API endpoints for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:
1. Check the documentation
2. Look at existing issues
3. Create a new issue with detailed description
4. Contact the development team

## 🎯 Future Enhancements

- [ ] Payment integration (Stripe, Razorpay)
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Advanced search and filtering
- [ ] Movie ratings and reviews
- [ ] Seat selection interface
- [ ] QR code tickets
- [ ] Analytics dashboard
- [ ] Multi-language support

---

**Built with ❤️ by InfoBeans Foundation**
