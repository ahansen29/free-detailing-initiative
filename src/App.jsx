// Every page and its URL. To add a page: make it in src/pages/, then add a line here.
import { createBrowserRouter, RouterProvider } from "react-router";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Mission from "./pages/Mission.jsx";
import Nominate from "./pages/Nominate.jsx";
import Gallery from "./pages/Gallery.jsx";
import Photos from "./pages/Photos.jsx";
import Book from "./pages/Book.jsx";
import Support from "./pages/Support.jsx";
import Privacy from "./pages/Privacy.jsx";
import NotFound from "./pages/NotFound.jsx";

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/mission", element: <Mission /> },
      { path: "/nominate", element: <Nominate /> },
      { path: "/gallery", element: <Gallery /> },
      { path: "/photos", element: <Photos /> },
      { path: "/book", element: <Book /> },
      { path: "/support", element: <Support /> },
      { path: "/privacy", element: <Privacy /> },
      { path: "*", element: <NotFound /> }
    ]
  }
]);

export default function App() {
  return <RouterProvider router={router} />;
}
