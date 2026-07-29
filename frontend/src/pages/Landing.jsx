import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Heart } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Landing = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [guestName, setGuestName] = useState('');
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // Skip fetching for reserved routes
    const reservedRoutes = ['home', 'rsvp', 'adminlogin', 'admin'];
    if (id && !reservedRoutes.includes(id)) {
      setLoading(true);
      axios.get(`${API}/invites/${id}`)
        .then(response => {
          setGuestName(response.data.name);
          sessionStorage.setItem('invite_id', id);
          sessionStorage.setItem('invite_name', response.data.name);
          if (response.data.email) sessionStorage.setItem('invite_email', response.data.email);
          if (response.data.contact) sessionStorage.setItem('invite_contact', response.data.contact);
        })
        .catch(err => {
          console.error('Invite not found:', err);
          setNotFound(true);
        })
        .finally(() => setLoading(false));
    } else {
      sessionStorage.removeItem('invite_id');
      sessionStorage.removeItem('invite_name');
      sessionStorage.removeItem('invite_email');
      sessionStorage.removeItem('invite_contact');
    }
  }, [id]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1611326292624-fac38ebb041e?crop=entropy&cs=srgb&fm=jpg&q=85)',
        }}
      >
        <div className="absolute inset-0 bg-wedding-deep/30"></div>
      </div>

      <div className="grain-overlay absolute inset-0"></div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="glass-card rounded-2xl p-8 md:p-12 max-w-2xl w-full text-center shadow-2xl">
          <div className="flex justify-center mb-6">
            <div className="bg-wedding-primary/20 p-4 rounded-full">
              <Heart className="w-8 h-8 text-wedding-primary fill-wedding-primary" />
            </div>
          </div>

          {loading ? (
            <div className="animate-pulse">
              <div className="h-16 bg-wedding-secondary/50 rounded mb-4"></div>
            </div>
          ) : notFound ? (
            <h1 className="font-script text-5xl md:text-7xl text-wedding-deep mb-4 animate-fade-up" data-testid="invitation-title">
              You Are Invited
            </h1>
          ) : guestName ? (
            <>
              <p className="font-cormorant text-2xl md:text-3xl text-wedding-main mb-2">Hi</p>
              <h1 
                className="font-script text-4xl md:text-6xl text-wedding-deep mb-2 animate-fade-up"
                data-testid="guest-name"
              >
                {guestName}
              </h1>
              <p className="font-cormorant text-xl md:text-2xl text-wedding-main italic">
                You Are Invited
              </p>
            </>
          ) : (
            <h1 
              className="font-script text-5xl md:text-7xl text-wedding-deep mb-4 animate-fade-up"
              data-testid="invitation-title"
            >
              You Are Invited
            </h1>
          )}

          <div className="flex items-center justify-center my-6">
            <div className="h-px w-20 bg-wedding-primary"></div>
            <div className="mx-4">
              <Heart className="w-4 h-4 text-wedding-primary fill-wedding-primary" />
            </div>
            <div className="h-px w-20 bg-wedding-primary"></div>
          </div>

          <div className="mb-8">
            <h2 className="font-playfair text-3xl md:text-4xl font-semibold text-wedding-deep mb-2">
              [Groom Name] & [Bride Name]
            </h2>
          </div>

          <div className="space-y-3 mb-10 font-manrope text-wedding-main">
            <p className="text-lg" data-testid="wedding-date">
              <span className="font-medium">Saturday, June 15, 2024</span>
            </p>
            <p className="text-base" data-testid="wedding-time">
              Ceremony at 4:00 PM
            </p>
            <p className="text-base" data-testid="wedding-venue">
              The Garden Estate<br />
              123 Celebration Lane, Beverly Hills, CA
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/rsvp')}
              className="btn-primary bg-wedding-primary text-white px-8 py-3 rounded-full font-medium tracking-wide shadow-md hover:bg-wedding-main"
              data-testid="rsvp-button"
            >
              RSVP
            </button>
            <button
              onClick={() => navigate('/home')}
              className="border-2 border-wedding-deep text-wedding-deep px-8 py-3 rounded-full font-medium tracking-wide hover:bg-wedding-deep hover:text-white transition-all duration-300"
              data-testid="more-details-button"
            >
              More Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
