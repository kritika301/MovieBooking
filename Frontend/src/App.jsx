// import { Route, Routes } from "react-router-dom";
// import Home from "./pages/Home";
// import Login from "./pages/Login";
// import Register from "./pages/Register";
// import ProtectedRoute from "./components/ProtectedRoute";
// import { useSelector } from "react-redux";
// import Loading from "./components/Loading";
// import Profile from "./pages/Profile";
// import Admin from "./pages/Admin";

// function App() {
//   const { loading } = useSelector((state) => state.loaders);

//   return (
//     <div>
//       {loading && <Loading />}

//       <Routes>
//         <Route
//           path="/"
//           element={
//             <ProtectedRoute><Home /></ProtectedRoute>
//           }
//         />
//         <Route
//           path="/admin"
//           element={
//             <ProtectedRoute><Admin /></ProtectedRoute>
//           }
//         />
//         <Route
//           path="/profile"
//           element={
//             <ProtectedRoute><Profile /></ProtectedRoute>
//           }
//         />

//         <Route
//           path="/login"
//           element={
//             <Login />
//           } />

//         <Route path="/register" element={<Register />} />
//       </Routes>

//     </div>
//   )
// }

// export default App




import { Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import MovieDetails from "./pages/MovieDetails";
import SeatSelection from "./pages/SeatSelection";
import Payment from "./pages/Payment";
import BookingSuccess from "./pages/BookingSuccess";
import AdminDashboard from "./pages/Admin";
import MovieForm from "./pages/Admin/MovieForm";
import ProtectedRoute from "./components/ProtectedRoute";
import { useSelector } from "react-redux";
import Loading from "./components/Loading";
import { SetUser } from "./redux/usersSlice";
import { getCurrentUser } from "./apicalls/users";

function App() {
  const { loading } = useSelector((state) => state.loaders);
  const dispatch = useDispatch();

  // Check if user is already authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const response = await getCurrentUser();
          if (response.success) {
            dispatch(SetUser(response.data));
          } else {
            localStorage.removeItem("token");
          }
        } catch (error) {
          localStorage.removeItem("token");
        }
      }
    };
    
    checkAuth();
  }, [dispatch]);

  return (
    <div>
      {loading && <Loading />}

      <Routes>
        <Route path="/" element={<Home />}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}/>
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>}/>
             <Route path="/movie/:movieId" element={<MovieDetails />}/>
             <Route path="/booking/:showtimeId" element={<ProtectedRoute><SeatSelection /></ProtectedRoute>}/>
             <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>}/>
             <Route path="/booking-success" element={<ProtectedRoute><BookingSuccess /></ProtectedRoute>}/>
             <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>}/>
             <Route path="/admin/movies/add" element={<ProtectedRoute><MovieForm /></ProtectedRoute>}/>
      </Routes>

    </div>
  )
}

export default App
