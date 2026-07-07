import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import { Heart, MapPin, Clock, Calendar, Shirt, Mail, Phone, Church, UtensilsCrossed } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Wedding date - Update this to your actual wedding date
  const weddingDate = new Date('2024-06-15T16:00:00');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = weddingDate - new Date();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, []);

  const timeline = [
    { time: '3:30 PM', event: 'Guest Arrival', description: 'Welcome drinks and light refreshments' },
    { time: '4:00 PM', event: 'Ceremony', description: 'Exchange of vows in the garden' },
    { time: '5:00 PM', event: 'Cocktail Hour', description: 'Celebrate with drinks and canapés' },
    { time: '6:30 PM', event: 'Reception', description: 'Dinner, toasts, and celebration' },
    { time: '8:00 PM', event: 'First Dance', description: 'Dance the night away' },
    { time: '11:00 PM', event: 'Grand Farewell', description: 'Sparkler send-off' },
  ];

  const galleryImages = [
    'https://images.unsplash.com/photo-1698897050888-c18a15b6703e?crop=entropy&cs=srgb&fm=jpg&q=85',
    'https://images.pexels.com/photos/14703685/pexels-photo-14703685.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    'https://images.unsplash.com/photo-1648237940646-8f0086c782aa?crop=entropy&cs=srgb&fm=jpg&q=85',
    'https://images.unsplash.com/photo-1611326292624-fac38ebb041e?crop=entropy&cs=srgb&fm=jpg&q=85',
    'https://images.unsplash.com/photo-1519741497674-611481863552?crop=entropy&cs=srgb&fm=jpg&q=85',
    'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?crop=entropy&cs=srgb&fm=jpg&q=85',
  ];

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="grain-overlay fixed inset-0 pointer-events-none"></div>

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden" data-testid="hero-section">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1611326292624-fac38ebb041e?crop=entropy&cs=srgb&fm=jpg&q=85)',
          }}
        >
          <div className="absolute inset-0 bg-wedding-deep/40"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="font-script text-5xl md:text-7xl mb-4 text-shadow" data-testid="home-title">
            [Groom] & [Bride]
          </h1>
          <p className="font-cormorant text-xl md:text-2xl tracking-widest uppercase">
            Are Getting Married
          </p>
        </div>
      </section>

      {/* Countdown Section */}
      <section className="py-16 px-4 bg-wedding-bg/50" data-testid="countdown-section">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-cormorant text-3xl md:text-4xl font-light text-wedding-deep mb-12 tracking-widest uppercase">
            Days Before We Say "I Do"
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-wedding-primary/20">
              <div className="text-4xl md:text-6xl font-playfair font-semibold text-wedding-primary" data-testid="countdown-days">{timeLeft.days}</div>
              <div className="text-sm md:text-base font-manrope text-wedding-deep mt-2 uppercase tracking-wider">Days</div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-wedding-primary/20">
              <div className="text-4xl md:text-6xl font-playfair font-semibold text-wedding-primary" data-testid="countdown-hours">{timeLeft.hours}</div>
              <div className="text-sm md:text-base font-manrope text-wedding-deep mt-2 uppercase tracking-wider">Hours</div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-wedding-primary/20">
              <div className="text-4xl md:text-6xl font-playfair font-semibold text-wedding-primary" data-testid="countdown-minutes">{timeLeft.minutes}</div>
              <div className="text-sm md:text-base font-manrope text-wedding-deep mt-2 uppercase tracking-wider">Minutes</div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-wedding-primary/20">
              <div className="text-4xl md:text-6xl font-playfair font-semibold text-wedding-primary" data-testid="countdown-seconds">{timeLeft.seconds}</div>
              <div className="text-sm md:text-base font-manrope text-wedding-deep mt-2 uppercase tracking-wider">Seconds</div>
            </div>
          </div>
        </div>
      </section>

      {/* Save the Date Calendar Section */}
      <section className="py-16 px-4" data-testid="calendar-section">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="bg-white/90 backdrop-blur-sm p-8 rounded-xl shadow-lg border border-wedding-secondary/30">
              <h3 className="font-script text-4xl text-wedding-deep mb-2 text-center">Save the Date</h3>
              <p className="font-cormorant text-xl text-center text-wedding-main mb-6">JUNE 2024</p>
              <div className="grid grid-cols-7 gap-2 text-center">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
                  <div key={i} className="font-manrope text-xs font-medium text-wedding-soft uppercase">{day}</div>
                ))}
                {[null, null, null, null, null, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30].map((date, i) => (
                  <div 
                    key={i} 
                    className={`p-2 text-sm font-manrope ${
                      date === 15 
                        ? 'bg-wedding-primary text-white rounded-full font-bold' 
                        : date ? 'text-wedding-deep' : ''
                    }`}
                  >
                    {date || ''}
                  </div>
                ))}
              </div>
            </div>
            <div className="relative h-[400px] rounded-xl overflow-hidden shadow-xl">
              <img 
                src="https://images.unsplash.com/photo-1698897050888-c18a15b6703e?crop=entropy&cs=srgb&fm=jpg&q=85" 
                alt="Couple"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Ceremony and Reception Section */}
      <section className="py-20 px-4 bg-wedding-bg/30" data-testid="ceremony-reception-section">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <MapPin className="w-8 h-8 text-wedding-primary mx-auto mb-4" />
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-wedding-deep mb-4 tracking-wider">
              Ceremony & Reception
            </h2>
            <div className="h-px w-24 bg-wedding-primary mx-auto"></div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Ceremony */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl overflow-hidden shadow-lg border border-wedding-secondary/30">
              <div className="h-48 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1519167758481-83f29da8c43a?crop=entropy&cs=srgb&fm=jpg&q=85" 
                  alt="Church"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <Church className="w-6 h-6 text-wedding-primary" />
                  <h3 className="font-playfair text-2xl font-semibold text-wedding-deep">Ceremony</h3>
                </div>
                <div className="space-y-3 text-wedding-main font-manrope">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-wedding-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Saturday, June 15, 2024</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-wedding-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">4:00 PM - 5:00 PM</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-wedding-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">The Garden Estate</p>
                      <p className="text-sm text-wedding-soft">123 Celebration Lane<br />Beverly Hills, CA 90210</p>
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <a 
                    href="https://maps.google.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block bg-wedding-primary text-white px-6 py-2 rounded-full font-medium text-sm hover:bg-wedding-main transition-colors"
                    data-testid="ceremony-map-link"
                  >
                    View on Map
                  </a>
                </div>
              </div>
            </div>

            {/* Reception */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl overflow-hidden shadow-lg border border-wedding-secondary/30">
              <div className="h-48 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?crop=entropy&cs=srgb&fm=jpg&q=85" 
                  alt="Reception"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <UtensilsCrossed className="w-6 h-6 text-wedding-primary" />
                  <h3 className="font-playfair text-2xl font-semibold text-wedding-deep">Reception</h3>
                </div>
                <div className="space-y-3 text-wedding-main font-manrope">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-wedding-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Saturday, June 15, 2024</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-wedding-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">6:30 PM - 11:00 PM</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-wedding-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">The Grand Ballroom</p>
                      <p className="text-sm text-wedding-soft">The Garden Estate<br />123 Celebration Lane, Beverly Hills, CA</p>
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <a 
                    href="https://maps.google.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block bg-wedding-primary text-white px-6 py-2 rounded-full font-medium text-sm hover:bg-wedding-main transition-colors"
                    data-testid="reception-map-link"
                  >
                    View on Map
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wedding Day Timeline */}
      <section className="py-20 px-4" data-testid="timeline-section">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <Clock className="w-8 h-8 text-wedding-primary mx-auto mb-4" />
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-wedding-deep mb-4 tracking-wider">
              Wedding Day Timeline
            </h2>
            <div className="h-px w-24 bg-wedding-primary mx-auto"></div>
          </div>

          <div className="space-y-4">
            {timeline.map((item, index) => (
              <div 
                key={index}
                className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-wedding-secondary/30 hover:shadow-xl transition-shadow"
                data-testid={`timeline-item-${index}`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="md:w-24 flex-shrink-0">
                    <span className="font-playfair text-lg font-semibold text-wedding-primary">{item.time}</span>
                  </div>
                  <div className="h-px md:h-12 md:w-px bg-wedding-primary md:mx-4"></div>
                  <div className="flex-1">
                    <h4 className="font-playfair text-xl font-semibold text-wedding-deep mb-1">{item.event}</h4>
                    <p className="font-manrope text-wedding-soft text-sm">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dress Code Section */}
      <section className="py-20 px-4 bg-wedding-bg/30" data-testid="dress-code-section">
        <div className="max-w-3xl mx-auto text-center">
          <Shirt className="w-8 h-8 text-wedding-primary mx-auto mb-4" />
          <h2 className="font-cormorant text-4xl md:text-5xl font-light text-wedding-deep mb-4 tracking-wider">
            Dress Code
          </h2>
          <div className="h-px w-24 bg-wedding-primary mx-auto mb-8"></div>
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
            <h3 className="font-playfair text-2xl font-semibold text-wedding-deep mb-4">Garden Formal</h3>
            <p className="font-manrope text-wedding-main text-lg leading-relaxed">
              We invite you to dress in your finest garden formal attire. Think flowing dresses, elegant suits, 
              and spring-inspired colors. Ladies, feel free to wear floral prints and pastels. Gentlemen, 
              a suit and tie in light, breathable fabrics would be perfect. Please note that the ceremony 
              will be held outdoors on grass, so choose your footwear accordingly.
            </p>
          </div>
        </div>
      </section>

      {/* Entourage Section */}
      <section className="py-20 px-4" data-testid="entourage-section">
        <div className="max-w-6xl mx-auto">
          {/* Photo above section */}
          <div className="relative h-64 mb-12 rounded-xl overflow-hidden shadow-xl">
            <img 
              src="https://images.unsplash.com/photo-1519741497674-611481863552?crop=entropy&cs=srgb&fm=jpg&q=85" 
              alt="Entourage"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-wedding-deep/40 flex items-center justify-center">
              <h2 className="font-script text-5xl md:text-7xl text-white text-shadow">Entourage</h2>
            </div>
          </div>

          <div className="space-y-12">
            {/* Parents */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <h3 className="font-cormorant text-3xl text-wedding-deep mb-6 text-center tracking-wider">Parents of the Couple</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-playfair text-xl font-semibold text-wedding-primary mb-3">Parents of the Groom</h4>
                  <p className="font-manrope text-wedding-main">Mr. Carmelito Cunanan Collado</p>
                  <p className="font-manrope text-wedding-main">Mrs. Editha Antazo Rivera</p>
                </div>
                <div>
                  <h4 className="font-playfair text-xl font-semibold text-wedding-primary mb-3">Parents of the Bride</h4>
                  <p className="font-manrope text-wedding-main">Mr. Alan Hernaez Maqui</p>
                  <p className="font-manrope text-wedding-main">Mrs. Lailani Añonuevo De la Peña</p>
                </div>
              </div>
            </div>

            {/* Primary Sponsors */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <h3 className="font-cormorant text-3xl text-wedding-deep mb-6 text-center tracking-wider">Primary Sponsors</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-playfair text-xl font-semibold text-wedding-primary mb-3">Ninongs</h4>
                  <ul className="space-y-2 font-manrope text-wedding-main text-sm">
                    <li>Mr. Julius O. Muñoz</li>
                    <li>Mr. Ferdinand Quirante</li>
                    <li>Mr. Edilberto Flores</li>
                    <li>Mr. Richard Collado</li>
                    <li>Mr. John Lynch</li>
                    <li>Mr. Crisaldo Cervo</li>
                    <li>Mr. Julito Hinay</li>
                    <li>Mr. Leonardo Dela Cruz</li>
                    <li>Mr. Robert Morado</li>
                    <li>Mr. Roldan Valdez</li>
                    <li>Mr. Bernie Comia</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-playfair text-xl font-semibold text-wedding-primary mb-3">Ninangs</h4>
                  <ul className="space-y-2 font-manrope text-wedding-main text-sm">
                    <li>Mrs. Chona Dela Cruz</li>
                    <li>Mrs. Emillete Quirante</li>
                    <li>Mrs. Bonita Flores</li>
                    <li>Mrs. Diana Mae Padcayan</li>
                    <li>Ms. Helen Hernaez</li>
                    <li>Mrs. Alejandra Cervo</li>
                    <li>Mrs. Ma Luz Cosio</li>
                    <li>Mrs. Reggie Milca</li>
                    <li>Mrs. Maryniza Saclolo</li>
                    <li>Mrs. Lagrimas Valdez</li>
                    <li>Mrs. Marife Bryan</li>
                    <li>Mrs. Grhema Pascua</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Matron of Honor & Best Man */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="text-center">
                  <h4 className="font-playfair text-xl font-semibold text-wedding-primary mb-3">Matron of Honor</h4>
                  <p className="font-manrope text-wedding-main">Alyssa Remieleen Maqui</p>
                </div>
                <div className="text-center">
                  <h4 className="font-playfair text-xl font-semibold text-wedding-primary mb-3">Best Man</h4>
                  <p className="font-manrope text-wedding-main">Jonas Gervacio</p>
                </div>
              </div>
            </div>

            {/* Bridesmaids & Groomsmen */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-playfair text-xl font-semibold text-wedding-primary mb-3 text-center">Bridesmaids</h4>
                  <ul className="space-y-2 font-manrope text-wedding-main text-sm">
                    <li>Maureen A. Ebrada</li>
                    <li>Lianne Maqui</li>
                    <li>Charlene Collado</li>
                    <li>Jovelle Ann Rañin</li>
                    <li>Mischelle Pereda</li>
                    <li>Vina Mae Bolado</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-playfair text-xl font-semibold text-wedding-primary mb-3 text-center">Groomsmen</h4>
                  <ul className="space-y-2 font-manrope text-wedding-main text-sm">
                    <li>Irving James Olinares</li>
                    <li>Christer Ramos</li>
                    <li>Dave Merino</li>
                    <li>Ace Aclan</li>
                    <li>Michael Fernandez</li>
                    <li>Marlo Maligaya</li>
                    <li>Jovic Barandino</li>
                    <li>Dave Edem</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Special Roles */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <h3 className="font-cormorant text-3xl text-wedding-deep mb-6 text-center tracking-wider">Special Roles</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div>
                  <h4 className="font-playfair text-lg font-semibold text-wedding-primary mb-2">Ring Bearer</h4>
                  <p className="font-manrope text-wedding-main text-sm">Kendall Allen Olinares</p>
                </div>
                <div>
                  <h4 className="font-playfair text-lg font-semibold text-wedding-primary mb-2">Coin Bearer</h4>
                  <p className="font-manrope text-wedding-main text-sm">Kalen Juan Rolle</p>
                </div>
                <div>
                  <h4 className="font-playfair text-lg font-semibold text-wedding-primary mb-2">Candle</h4>
                  <p className="font-manrope text-wedding-main text-sm">Maureen A. Ebrada<br />Christer Ramos</p>
                </div>
                <div>
                  <h4 className="font-playfair text-lg font-semibold text-wedding-primary mb-2">Veil</h4>
                  <p className="font-manrope text-wedding-main text-sm">Lianne Maqui<br />Dave Merino</p>
                </div>
                <div>
                  <h4 className="font-playfair text-lg font-semibold text-wedding-primary mb-2">Bible Bearer</h4>
                  <p className="font-manrope text-wedding-main text-sm">Kalen Juan Rolle</p>
                </div>
                <div>
                  <h4 className="font-playfair text-lg font-semibold text-wedding-primary mb-2">Cord</h4>
                  <p className="font-manrope text-wedding-main text-sm">Charlene Collado<br />Ace Aclan</p>
                </div>
              </div>
            </div>

            {/* Flower Girls */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <h3 className="font-cormorant text-3xl text-wedding-deep mb-6 text-center tracking-wider">Flower Girls</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <p className="font-manrope text-wedding-main text-sm">Ashera Grace Merino</p>
                <p className="font-manrope text-wedding-main text-sm">Ina Marie Maqui</p>
                <p className="font-manrope text-wedding-main text-sm">Mary Roxanne Junsay</p>
                <p className="font-manrope text-wedding-main text-sm">Charmaigne Collado</p>
                <p className="font-manrope text-wedding-main text-sm">Maria Romaigne Junsay</p>
                <p className="font-manrope text-wedding-main text-sm">Allanie Maqui</p>
                <p className="font-manrope text-wedding-main text-sm">Zabrina Urriza</p>
                <p className="font-manrope text-wedding-main text-sm">Helene Bamba</p>
                <p className="font-manrope text-wedding-main text-sm">Lordaine Maryx Figuracion</p>
                <p className="font-manrope text-wedding-main text-sm">Macy Kielle Iguiban</p>
                <p className="font-manrope text-wedding-main text-sm">Vallexia Suyat</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Till Death Do Us Part Collage */}
      <section className="py-20 px-4 bg-wedding-bg/30" data-testid="collage-section">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-script text-5xl md:text-7xl text-wedding-deep text-center mb-12">Till Death Do Us Part</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryImages.slice(0, 3).map((image, index) => (
              <div 
                key={index}
                className="aspect-square overflow-hidden rounded-xl shadow-lg"
              >
                <img 
                  src={image} 
                  alt={`Collage ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gentle Reminders Section */}
      <section className="py-20 px-4" data-testid="reminders-section">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-script text-5xl md:text-6xl text-wedding-deep text-center mb-12">Gentle Reminders</h2>
          <div className="space-y-6">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <h3 className="font-playfair text-2xl font-semibold text-wedding-deep mb-4">Children</h3>
              <p className="font-manrope text-wedding-main leading-relaxed">
                To allow all of our guests to celebrate without distraction, we respectfully request that the 
                wedding reception be an adults-only event. Thank you for your understanding.
              </p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <h3 className="font-playfair text-2xl font-semibold text-wedding-deep mb-4">Unplugged Ceremony</h3>
              <p className="font-manrope text-wedding-main leading-relaxed">
                We are having an unplugged ceremony, meaning we kindly ask you to put away your phones and cameras. 
                We want everyone to be fully in the moment with us. Don't worry—our photographer will capture everything 
                so you can relive the memories with us later!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* RSVP Section with Photo */}
      <section className="py-20 px-4 bg-wedding-bg/30" data-testid="rsvp-cta-section">
        <div className="max-w-6xl mx-auto">
          <div className="relative rounded-xl overflow-hidden shadow-2xl">
            <div className="absolute inset-0">
              <img 
                src="https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?crop=entropy&cs=srgb&fm=jpg&q=85" 
                alt="RSVP"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-wedding-deep/60"></div>
            </div>
            <div className="relative z-10 text-center py-20 px-4 text-white">
              <h2 className="font-script text-5xl md:text-7xl mb-6">R.S.V.P</h2>
              <p className="font-cormorant text-xl md:text-2xl mb-2 italic">répondez s'il vous plaît</p>
              <p className="font-manrope text-lg mb-8 max-w-2xl mx-auto">
                As we start this new chapter together, it would mean so much to celebrate it with the people 
                dearest to our hearts. Kindly take a moment to complete this RSVP form to help us prepare 
                with love and care. We can't wait to share this beautiful day with you.
              </p>
              <button
                onClick={() => navigate('/rsvp')}
                className="bg-wedding-primary text-white px-10 py-4 rounded-full font-medium text-lg hover:bg-wedding-main transition-colors shadow-lg"
                data-testid="rsvp-cta-button"
              >
                Click Here to RSVP
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story with Collage */}
      <section className="py-20 px-4" data-testid="our-story-section">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <Heart className="w-8 h-8 text-wedding-primary fill-wedding-primary mx-auto mb-4" />
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-wedding-deep mb-4 tracking-wider">
              Our Story
            </h2>
            <div className="h-px w-24 bg-wedding-primary mx-auto"></div>
          </div>

          {/* Collage before story */}
          <div className="grid grid-cols-3 gap-4 mb-12">
            {galleryImages.slice(0, 3).map((image, index) => (
              <div 
                key={index}
                className="aspect-square overflow-hidden rounded-xl shadow-lg transform hover:scale-105 transition-transform"
              >
                <img 
                  src={image} 
                  alt={`Story ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Photo above story */}
          <div className="relative h-96 mb-8 rounded-xl overflow-hidden shadow-xl">
            <img 
              src="https://images.unsplash.com/photo-1698897050888-c18a15b6703e?crop=entropy&cs=srgb&fm=jpg&q=85" 
              alt="Couple"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Story text */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 md:p-12 shadow-lg border border-wedding-secondary/30">
            <p className="font-manrope text-wedding-main text-lg leading-relaxed mb-6">
              Our love story began on a beautiful spring day in 2018, when fate brought us together at a mutual friend's gathering. 
              From that first conversation, we knew there was something special between us.
            </p>
            <p className="font-manrope text-wedding-main text-lg leading-relaxed mb-6">
              Through years of adventures, laughter, and unwavering support for each other, our bond has only grown stronger. 
              We've traveled the world together, built a home filled with love, and created countless memories that we'll cherish forever.
            </p>
            <p className="font-manrope text-wedding-main text-lg leading-relaxed">
              Now, we're thrilled to begin this next chapter of our journey together, and we couldn't imagine celebrating 
              without the people who mean the most to us. Thank you for being part of our story.
            </p>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-20 px-4 bg-wedding-bg/30" data-testid="gallery-section">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <Heart className="w-8 h-8 text-wedding-primary fill-wedding-primary mx-auto mb-4" />
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-wedding-deep mb-4 tracking-wider">
              Our Gallery
            </h2>
            <div className="h-px w-24 bg-wedding-primary mx-auto"></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryImages.map((image, index) => (
              <div 
                key={index}
                className="aspect-square overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-shadow group"
                data-testid={`gallery-image-${index}`}
              >
                <img 
                  src={image} 
                  alt={`Gallery ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4" data-testid="contact-section">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <Mail className="w-8 h-8 text-wedding-primary mx-auto mb-4" />
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-wedding-deep mb-4 tracking-wider">
              Contact Us
            </h2>
            <div className="h-px w-24 bg-wedding-primary mx-auto"></div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
            <p className="font-manrope text-wedding-main text-center mb-8">
              Have questions? We'd love to hear from you!
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="text-center">
                <div className="bg-wedding-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Mail className="w-6 h-6 text-wedding-primary" />
                </div>
                <h4 className="font-playfair text-lg font-semibold text-wedding-deep mb-2">Email</h4>
                <a href="mailto:wedding@example.com" className="font-manrope text-wedding-soft hover:text-wedding-primary transition-colors">
                  wedding@example.com
                </a>
              </div>
              <div className="text-center">
                <div className="bg-wedding-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Phone className="w-6 h-6 text-wedding-primary" />
                </div>
                <h4 className="font-playfair text-lg font-semibold text-wedding-deep mb-2">Phone</h4>
                <a href="tel:+11234567890" className="font-manrope text-wedding-soft hover:text-wedding-primary transition-colors">
                  +1 (123) 456-7890
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
