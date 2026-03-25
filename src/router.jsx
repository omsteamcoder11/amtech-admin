import { createBrowserRouter } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/dashboard/Dashboard'
import Products from './pages/products/Products'
import Categories from './pages/categories/Categories'
import Enquiries from './pages/enquiries/Enquiries'
import Users from './pages/users/Users'
import Login from './pages/login/Login'

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'products', element: <Products /> },
      { path: 'categories', element: <Categories /> },
      { path: 'enquiries', element: <Enquiries /> },
      { path: 'users', element: <Users /> },
    ]
  }
])