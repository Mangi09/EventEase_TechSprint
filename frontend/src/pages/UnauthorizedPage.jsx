import { Link } from 'react-router-dom';

const UnauthorizedPage = () => (
  <div className="container mx-auto px-4 py-16 text-center">
    <h1 className="text-4xl font-bold text-danger mb-4">Unauthorized</h1>
    <p className="text-gray-600 mb-8">You don't have permission to access this page.</p>
    <Link to="/" className="btn btn-primary">Go Home</Link>
  </div>
);

export default UnauthorizedPage;
