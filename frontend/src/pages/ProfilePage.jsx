import { useAuth } from '../contexts/AuthContext';

const ProfilePage = () => {
  const { currentUser, userRole } = useAuth();
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>
      <div className="bg-white rounded-lg shadow-card p-6">
        <p><strong>Email:</strong> {currentUser?.email}</p>
        <p><strong>Role:</strong> {userRole}</p>
      </div>
    </div>
  );
};

export default ProfilePage;
