import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="container mx-auto px-4 py-16 text-center">
    <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
    <Link to="/" className="btn btn-primary">Go Home</Link>
  </div>
);

export default NotFoundPage;
