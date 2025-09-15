import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../apicalls/users';
import { useDispatch, useSelector } from 'react-redux';
import { SetUser } from '../redux/usersSlice';
import { ShowLoading, HideLoading } from '../redux/loadersSlice';

function ProtectedRoute({ children }) {
  const { user } = useSelector((state) => state.users);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fetchUser = async () => {
    try {
      dispatch(ShowLoading())
      const res = await getCurrentUser();
      dispatch(HideLoading())
      if (res.success) {
        dispatch(SetUser(res.data));

      } else {
        dispatch(SetUser(null));
        toast.error(res.message);
        // If unauthorized, redirect to login
        if (res.message?.toLowerCase().includes('unauth') || res.message?.toLowerCase().includes('token')) {
          navigate('/login');
        }
      }
    }
    catch (err) {
      dispatch(HideLoading())
      dispatch(SetUser(null));
      toast.error("Something went worng");
      navigate('/login');
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);


  return (
    user && (
    <div>
      {children}
    </div>
    )
  );
}

export default ProtectedRoute;
