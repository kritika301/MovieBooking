import React ,{ useEffect }from "react";
import { assets } from "../../assets/assets.js";
import { Link , useNavigate} from "react-router-dom";
import { toast } from "react-toastify";
import { RegisterUser, LoginWithGoogle } from "../../apicalls/users.jsx";
import { HideLoading, ShowLoading } from "../../redux/loadersSlice.jsx";
import { useDispatch } from "react-redux";
import { GoogleLogin } from "@react-oauth/google";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

function Register(){
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleSubmit = async(event) => {
        event.preventDefault();

         const formData = new FormData(event.target);
         const values = {
            name: formData.get("name"),
            email: formData.get("email"),
            password: formData.get("password"),
        }
        
        // Frontend validations for required fields and email format
        if(!values.name){
            toast.error("Full name is required."); // popup opens here
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(values.email)){
            toast.error("Please enter a valid email address."); // popup opens here
            return;
        }
        if(!values.password){
            toast.error("Password is required."); // popup opens here
            return;
        }
        
        try{
            dispatch(ShowLoading())
            const res = await RegisterUser(values);
            dispatch(HideLoading())

            if(res.success){
                toast.success(res.message);
                // Store token and redirect to dashboard
                localStorage.setItem("token", res.token);
                // Set user in Redux store
                dispatch(SetUser({ name: values.name, email: values.email, isAdmin: false }));
                navigate("/dashboard");
            }
            else{
                // Duplicate email message handled from backend and shown here
                toast.error(res.message || "User already exists, please use another email.");
            }
        }
        catch(err){
            dispatch(HideLoading())
            toast.error(err.message);
        }
    };
       
    useEffect(()=>{
        if(localStorage.getItem("token")){
          navigate("/dashboard");
        }
      },[]);
    
    

    return(
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
            <Navbar />
            <div className="flex items-center justify-center min-h-screen px-6 sm:px-0">
        
            <div className="bg-white p-10 rounded-2xl shadow-2xl w-full sm:w-96 border border-red-100"> 
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-red-600 mb-2">Create Account</h2>
                    <p className="text-gray-600">Join us for the best movie experience</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                     <div className="mb-4 flex items-center gap-3 w-full px-5 py-3 rounded-lg border-2 border-red-200 focus-within:border-red-500 transition">
                        <img src={assets.person_icon} alt="person image" className="w-5 h-5" />
                        <input name="name" className="flex-1 bg-transparent outline-none text-gray-700" type="text" placeholder="Full Name" required/>
                     </div>

                      <div className="mb-4 flex items-center gap-3 w-full px-5 py-3 rounded-lg border-2 border-red-200 focus-within:border-red-500 transition">
                        <img src={assets.mail_icon} alt="email" className="w-5 h-5" />
                        <input name="email" className="flex-1 bg-transparent outline-none text-gray-700" type="email" placeholder="Email address" required/>
                     </div>

                      <div className="mb-4 flex items-center gap-3 w-full px-5 py-3 rounded-lg border-2 border-red-200 focus-within:border-red-500 transition">
                        <img src={assets.lock_icon} alt="password" className="w-5 h-5" />
                        <input name="password" className="flex-1 bg-transparent outline-none text-gray-700" type="password" placeholder="Password" required/>
                     </div>
                    
                    <div className="flex items-center">
                        <input type="checkbox" className="mr-2" required />
                        <span className="text-sm text-gray-600">
                            I agree to the <span className="text-red-600 cursor-pointer">Terms of Service</span> and <span className="text-red-600 cursor-pointer">Privacy Policy</span>
                        </span>
                    </div>

                     <button className="w-full py-3 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition-all duration-300 hover:scale-105" type="submit" >Create Account</button>

                </form>
                      {/* Google Login Button: on success we post credential to backend */}
                                <div className="mt-4 flex justify-center">
                                  <GoogleLogin
                                    onSuccess={async (response) => {
                                      try {
                                        dispatch(ShowLoading());
                                        const credential = response?.credential;
                                        const res = await LoginWithGoogle(credential);
                                        dispatch(HideLoading());
        if(res.success){
          toast.success(res.message);
          localStorage.setItem("token", res.data);
          // Set user in Redux store
          dispatch(SetUser(res.user || { name: values.name, isAdmin: false }));
          navigate("/dashboard");
        } else {
                                          toast.error(res.message || "Google login failed");
                                        }
                                      } catch (err) {
                                        dispatch(HideLoading());
                                        toast.error(err?.message || "Google login failed");
                                      }
                                    }}
                                    onError={() => toast.error("Google login failed")}
                                    useOneTap
                                  />
                                </div>


                <p className="text-gray-400 text-center text-xs mt-4">Already have an account?{' '}
                    <Link to="/login" className=" text-blue-400 cursor-pointer underline">Login Here</Link>
                </p>
            </div> 
            </div>
            <Footer />
        </div>
        
    )
}

export default Register;