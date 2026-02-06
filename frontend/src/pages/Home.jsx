import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import { Heart, MapPin, Clock, Calendar, Shirt, Mail, Phone } from 'lucide-react';

const Home = () => {
  const schedule = [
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
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1611326292624-fac38ebb041e?crop=entropy&cs=srgb&fm=jpg&q=85)',
          }}
        >
          <div className="absolute inset-0 bg-wedding-deep/40"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="font-playfair text-5xl md:text-7xl font-semibold mb-4 text-shadow" data-testid="home-title">
            Our Wedding
          </h1>
          <p className="font-manrope text-xl md:text-2xl tracking-wide">
            [Groom] & [Bride]
          </p>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20 px-4 max-w-6xl mx-auto" data-testid="our-story-section">
        <div className="text-center mb-12">
          <Heart className="w-8 h-8 text-wedding-warm fill-wedding-warm mx-auto mb-4" />
          <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-wedding-deep mb-4">
            Our Story
          </h2>
          <div className="h-px w-24 bg-wedding-soft mx-auto"></div>
        </div>
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* Image on Left */}
          <div className="order-2 md:order-1">
            <div className="aspect-[4/5] rounded-xl overflow-hidden shadow-xl">
              <img 
                src="https://images.unsplash.com/photo-1698897050888-c18a15b6703e?crop=entropy&cs=srgb&fm=jpg&q=85" 
                alt="Couple photo"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          
          {/* Text on Right */}
          <div className="order-1 md:order-2 bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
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

      {/* Event Details Section */}
      <section className="py-20 px-4 bg-wedding-primary/30" data-testid="event-details-section">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <MapPin className="w-8 h-8 text-wedding-warm mx-auto mb-4" />
            <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-wedding-deep mb-4">
              Event Details
            </h2>
            <div className="h-px w-24 bg-wedding-soft mx-auto"></div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Ceremony */}
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <h3 className="font-playfair text-2xl font-semibold text-wedding-deep mb-4">Ceremony</h3>
              <div className="space-y-3 text-wedding-main font-manrope">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-wedding-warm mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Saturday, June 15, 2024</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-wedding-warm mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">4:00 PM - 5:00 PM</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-wedding-warm mt-1 flex-shrink-0" />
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
                  className="inline-block bg-wedding-warm text-white px-6 py-2 rounded-full font-medium text-sm hover:bg-wedding-warm/90 transition-colors"
                  data-testid="ceremony-map-link"
                >
                  View on Map
                </a>
              </div>
            </div>

            {/* Reception */}
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
              <h3 className="font-playfair text-2xl font-semibold text-wedding-deep mb-4">Reception</h3>
              <div className="space-y-3 text-wedding-main font-manrope">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-wedding-warm mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Saturday, June 15, 2024</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-wedding-warm mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">6:30 PM - 11:00 PM</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-wedding-warm mt-1 flex-shrink-0" />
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
                  className="inline-block bg-wedding-warm text-white px-6 py-2 rounded-full font-medium text-sm hover:bg-wedding-warm/90 transition-colors"
                  data-testid="reception-map-link"
                >
                  View on Map
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Schedule Section */}
      <section className="py-20 px-4" data-testid="schedule-section">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <Clock className="w-8 h-8 text-wedding-warm mx-auto mb-4" />
            <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-wedding-deep mb-4">
              Schedule
            </h2>
            <div className="h-px w-24 bg-wedding-soft mx-auto"></div>
          </div>

          <div className="space-y-4">
            {schedule.map((item, index) => (
              <div 
                key={index}
                className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-wedding-secondary/30 hover:shadow-xl transition-shadow"
                data-testid={`schedule-item-${index}`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="md:w-24 flex-shrink-0">
                    <span className="font-playfair text-lg font-semibold text-wedding-warm">{item.time}</span>
                  </div>
                  <div className="h-px md:h-12 md:w-px bg-wedding-soft md:mx-4"></div>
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
      <section className="py-20 px-4 bg-wedding-primary/30" data-testid="dress-code-section">
        <div className="max-w-3xl mx-auto text-center">
          <Shirt className="w-8 h-8 text-wedding-warm mx-auto mb-4" />
          <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-wedding-deep mb-4">
            Dress Code
          </h2>
          <div className="h-px w-24 bg-wedding-soft mx-auto mb-8"></div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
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

      {/* Gallery Section */}
      <section className="py-20 px-4" data-testid="gallery-section">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <Heart className="w-8 h-8 text-wedding-warm fill-wedding-warm mx-auto mb-4" />
            <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-wedding-deep mb-4">
              Gallery
            </h2>
            <div className="h-px w-24 bg-wedding-soft mx-auto"></div>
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
      <section className="py-20 px-4 bg-wedding-primary/30" data-testid="contact-section">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <Mail className="w-8 h-8 text-wedding-warm mx-auto mb-4" />
            <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-wedding-deep mb-4">
              Contact Us
            </h2>
            <div className="h-px w-24 bg-wedding-soft mx-auto"></div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-wedding-secondary/30">
            <p className="font-manrope text-wedding-main text-center mb-8">
              Have questions? We'd love to hear from you!
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="text-center">
                <div className="bg-wedding-warm/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Mail className="w-6 h-6 text-wedding-warm" />
                </div>
                <h4 className="font-playfair text-lg font-semibold text-wedding-deep mb-2">Email</h4>
                <a href="mailto:wedding@example.com" className="font-manrope text-wedding-soft hover:text-wedding-warm transition-colors">
                  wedding@example.com
                </a>
              </div>
              <div className="text-center">
                <div className="bg-wedding-warm/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Phone className="w-6 h-6 text-wedding-warm" />
                </div>
                <h4 className="font-playfair text-lg font-semibold text-wedding-deep mb-2">Phone</h4>
                <a href="tel:+11234567890" className="font-manrope text-wedding-soft hover:text-wedding-warm transition-colors">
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
