import { useNavigate, Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Clock, Phone, Mail, ChevronRight, BookOpen, Users, Award, Sparkles } from 'lucide-react';
import { SiFacebook, SiInstagram, SiYoutube } from 'react-icons/si';
import CountdownTimer from '../components/CountdownTimer';
import { useGetUpcomingWorkshops } from '../hooks/useQueries';

const courses = [
  {
    title: 'Nakshatra Master Course',
    mrp: 35000,
    price: 28000,
    desc: 'Deep dive into the 27 Nakshatras and their profound influence on human destiny.',
    icon: '⭐',
  },
  {
    title: 'Advanced Predictive Astrology',
    mrp: 30000,
    price: 21000,
    desc: 'Master advanced techniques for accurate life predictions using Vedic principles.',
    icon: '🔮',
  },
  {
    title: 'Predictive Prashna Course',
    mrp: 14500,
    price: 11000,
    desc: 'Learn the ancient art of Prashna (Horary) astrology for instant answers.',
    icon: '❓',
  },
  {
    title: 'Panchang & Remedies Course',
    mrp: 15000,
    price: 11000,
    desc: 'Understand Panchang, muhurtas, and powerful Vedic remedies for life challenges.',
    icon: '📅',
  },
];

const testimonials = [
  {
    name: 'Priya Sharma',
    location: 'Delhi',
    text: 'Astrologer Nishant Madhav\'s guidance transformed my understanding of my life path. His predictions were remarkably accurate and his remedies truly helped.',
    rating: 5,
  },
  {
    name: 'Rajesh Kumar',
    location: 'Mumbai',
    text: 'The Nakshatra Master Course is exceptional. The depth of knowledge and clarity of teaching is unmatched. Highly recommend to anyone serious about Vedic astrology.',
    rating: 5,
  },
  {
    name: 'Anita Verma',
    location: 'Bangalore',
    text: 'I booked a 1-hour consultation and it was life-changing. Nishant ji has a rare gift for connecting cosmic patterns to real-life situations.',
    rating: 5,
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { data: workshops } = useGetUpcomingWorkshops();
  const nextWorkshop = workshops && workshops.length > 0 ? workshops[0] : null;

  return (
    <div className="bg-ivory">
      {/* ── Section 1: Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        {/* Background */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/assets/generated/hero-bg.dim_1440x800.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ivory/95 via-ivory/80 to-ivory/40" />

        {/* Decorative stars */}
        <div className="absolute top-20 right-20 text-gold opacity-30 text-6xl animate-float hidden lg:block">✦</div>
        <div className="absolute bottom-32 right-40 text-gold opacity-20 text-4xl animate-float hidden lg:block" style={{ animationDelay: '1s' }}>✦</div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-4 px-3 py-1">
              <Sparkles className="w-3 h-3 mr-1" /> Vedic Astrology & Cosmic Wisdom
            </Badge>
            <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-charcoal leading-tight mb-4">
              Navigate Your{' '}
              <span className="text-gold-gradient">Destiny</span>{' '}
              with the Stars
            </h1>
            <p className="font-body text-lg text-warm-gray mb-8 leading-relaxed">
              Discover the ancient wisdom of Vedic astrology with Astrologer Nishant Madhav.
              Get personalized consultations, enroll in expert-led courses, and transform your life
              through cosmic guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={() => navigate({ to: '/book-consultation' })}
                className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold text-base px-8 py-3 rounded-full shadow-md hover:shadow-lg transition-all duration-200"
                size="lg"
              >
                Book Consultation
              </Button>
              <Button
                onClick={() => navigate({ to: '/courses' })}
                variant="outline"
                className="border-2 border-gold text-gold hover:bg-gold hover:text-white font-heading font-semibold text-base px-8 py-3 rounded-full transition-all duration-200"
                size="lg"
              >
                Explore Courses
              </Button>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6 mt-10">
              {[
                { icon: Users, label: '2000+ Students' },
                { icon: Award, label: '15+ Years Experience' },
                { icon: BookOpen, label: '4 Expert Courses' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-gold" />
                  <span className="text-xs font-body text-warm-gray">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: About Astrologer ──────────────────────────────────── */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Photo */}
            <div className="flex justify-center lg:justify-start">
              <div className="relative">
                <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-gold-100 border-4 border-gold-200 flex items-center justify-center overflow-hidden shadow-gold">
                  <div className="text-center">
                    <div className="text-6xl mb-2">🌟</div>
                    <p className="font-heading font-semibold text-gold-700 text-sm">Astrologer</p>
                    <p className="font-heading font-bold text-charcoal text-base">Nishant Madhav</p>
                  </div>
                </div>
                <div className="absolute -bottom-3 -right-3 bg-saffron text-white rounded-full px-4 py-2 text-xs font-heading font-semibold shadow-md">
                  15+ Years
                </div>
              </div>
            </div>

            {/* Content */}
            <div>
              <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
                About the Astrologer
              </Badge>
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-charcoal mb-4">
                Astrologer <span className="text-gold">Nishant Madhav</span>
              </h2>
              <div className="space-y-3 font-body text-warm-gray leading-relaxed">
                <p>Astrologer Nishant Madhav is a renowned Vedic astrologer with over 15 years of dedicated practice in Jyotish Shastra, Nakshatra analysis, and Prashna astrology.</p>
                <p>He has guided thousands of individuals across India and abroad, helping them navigate life's most critical decisions — from career and marriage to health and spiritual growth.</p>
                <p>A student of traditional Vedic texts, Nishant ji combines ancient wisdom with modern clarity, making astrology accessible, practical, and deeply transformative.</p>
                <p>His courses are structured for both beginners and advanced learners, offering a complete journey from foundational concepts to expert-level predictive techniques.</p>
              </div>
              <Button
                asChild
                className="mt-6 bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full px-6"
              >
                <Link to="/book-consultation">Book a Consultation</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 3: Consultation Overview ────────────────────────────── */}
      <section className="section-padding bg-ivory">
        <div className="container-max">
          <div className="text-center mb-10">
            <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
              Personal Guidance
            </Badge>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-charcoal">
              Book a <span className="text-gold">Consultation</span>
            </h2>
            <p className="font-body text-warm-gray mt-2 max-w-xl mx-auto">
              Get personalized astrological guidance from Astrologer Nishant Madhav via Google Meet or Zoom.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* 1 Hour */}
            <Card className="border-2 border-gold-200 hover:border-gold hover:shadow-gold transition-all duration-300 bg-white">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-gold-100 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-7 h-7 text-gold" />
                </div>
                <h3 className="font-heading font-bold text-xl text-charcoal mb-2">1 Hour Session</h3>
                <p className="font-body text-warm-gray text-sm mb-4">
                  Comprehensive birth chart analysis, life predictions, and detailed remedies for all life areas.
                </p>
                <div className="flex items-center justify-center gap-2 mb-5">
                  <span className="font-heading font-bold text-2xl text-charcoal">₹2,100</span>
                  <span className="text-xs text-warm-gray font-body">/ session</span>
                </div>
                <Button
                  asChild
                  className="w-full bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                >
                  <Link to="/book-consultation">Book Now</Link>
                </Button>
              </CardContent>
            </Card>

            {/* 30 Minutes */}
            <Card className="border-2 border-gold-200 hover:border-gold hover:shadow-gold transition-all duration-300 bg-white">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-saffron-100 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-7 h-7 text-saffron" />
                </div>
                <h3 className="font-heading font-bold text-xl text-charcoal mb-2">30 Minute Session</h3>
                <p className="font-body text-warm-gray text-sm mb-4">
                  Focused consultation on a specific question or life area — quick, precise, and actionable.
                </p>
                <div className="flex items-center justify-center gap-2 mb-5">
                  <span className="font-heading font-bold text-2xl text-charcoal">₹1,100</span>
                  <span className="text-xs text-warm-gray font-body">/ session</span>
                </div>
                <Button
                  asChild
                  variant="outline"
                  className="w-full border-2 border-saffron text-saffron hover:bg-saffron hover:text-white font-heading font-semibold rounded-full"
                >
                  <Link to="/book-consultation">Book Now</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Section 4: Courses Overview ──────────────────────────────────── */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="text-center mb-10">
            <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
              Learn Vedic Astrology
            </Badge>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-charcoal">
              Expert <span className="text-gold">Courses</span>
            </h2>
            <p className="font-body text-warm-gray mt-2 max-w-xl mx-auto">
              Structured learning paths from foundational to advanced Vedic astrology.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {courses.map((course) => (
              <Card
                key={course.title}
                className="border border-gold-200 hover:border-gold hover:shadow-card-hover transition-all duration-300 bg-ivory group"
              >
                <CardContent className="p-5">
                  <div className="text-3xl mb-3">{course.icon}</div>
                  <h3 className="font-heading font-semibold text-base text-charcoal mb-2 leading-tight">{course.title}</h3>
                  <p className="font-body text-xs text-warm-gray mb-4 leading-relaxed">{course.desc}</p>
                  <div className="mb-4">
                    <span className="text-xs text-warm-gray line-through font-body">₹{course.mrp.toLocaleString('en-IN')}</span>
                    <div className="font-heading font-bold text-xl text-charcoal">
                      ₹{course.price.toLocaleString('en-IN')}
                    </div>
                    <Badge className="bg-saffron-100 text-saffron-700 border-0 text-xs mt-1">
                      Save ₹{(course.mrp - course.price).toLocaleString('en-IN')}
                    </Badge>
                  </div>
                  <Button
                    asChild
                    size="sm"
                    className="w-full bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full text-xs"
                  >
                    <Link to="/courses">Enroll Now</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button
              asChild
              variant="outline"
              className="border-2 border-gold text-gold hover:bg-gold hover:text-white font-heading font-semibold rounded-full px-8"
            >
              <Link to="/courses">View All Courses <ChevronRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Section 5: Live Classes & Workshops ─────────────────────────── */}
      <section className="section-padding bg-ivory">
        <div className="container-max">
          <div className="text-center mb-10">
            <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
              Live Learning
            </Badge>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-charcoal">
              Live Classes & <span className="text-gold">Workshops</span>
            </h2>
            <p className="font-body text-warm-gray mt-2 max-w-xl mx-auto">
              Join live interactive sessions and paid workshops with Astrologer Nishant Madhav.
            </p>
          </div>

          {nextWorkshop ? (
            <div className="max-w-2xl mx-auto">
              <Card className="border-2 border-gold-200 bg-white shadow-card overflow-hidden">
                <div className="bg-gold-gradient p-4">
                  <Badge className="bg-white/20 text-white border-0 text-xs font-body">Next Event</Badge>
                </div>
                <CardContent className="p-6">
                  <h3 className="font-heading font-bold text-xl text-charcoal mb-2">{nextWorkshop.title}</h3>
                  <p className="font-body text-warm-gray text-sm mb-4">{nextWorkshop.description}</p>
                  <div className="flex items-center justify-between flex-wrap gap-4 mb-5">
                    <CountdownTimer
                      targetDate={new Date(Number(nextWorkshop.date) / 1_000_000)}
                    />
                    <div className="text-right">
                      <div className="font-heading font-bold text-2xl text-charcoal">
                        ₹{Number(nextWorkshop.price).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <Button
                    asChild
                    className="w-full bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                  >
                    <Link to="/workshops">Register Now</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">
              <Card className="border-2 border-gold-200 bg-white shadow-card">
                <CardContent className="p-8 text-center">
                  <div className="text-4xl mb-3">🎓</div>
                  <h3 className="font-heading font-bold text-xl text-charcoal mb-2">Upcoming Workshops</h3>
                  <p className="font-body text-warm-gray text-sm mb-5">
                    New live workshops and classes are being scheduled. Stay tuned for announcements!
                  </p>
                  <Button
                    asChild
                    className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full px-8"
                  >
                    <Link to="/workshops">View All Workshops</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* ── Section 6: Testimonials + Contact ───────────────────────────── */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Testimonials */}
            <div>
              <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
                What Students Say
              </Badge>
              <h2 className="font-heading font-bold text-3xl text-charcoal mb-6">
                Student <span className="text-gold">Testimonials</span>
              </h2>
              <div className="space-y-4">
                {testimonials.map((t) => (
                  <Card key={t.name} className="border border-gold-200 bg-ivory shadow-xs">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-1 mb-2">
                        {Array.from({ length: t.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 text-gold fill-gold" />
                        ))}
                      </div>
                      <p className="font-body text-sm text-warm-gray italic mb-3">"{t.text}"</p>
                      <div>
                        <p className="font-heading font-semibold text-sm text-charcoal">{t.name}</p>
                        <p className="font-body text-xs text-warm-gray">{t.location}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div>
              <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
                Get in Touch
              </Badge>
              <h2 className="font-heading font-bold text-3xl text-charcoal mb-6">
                Contact <span className="text-gold">Us</span>
              </h2>
              <div className="space-y-4 mb-6">
                <a
                  href="tel:8700810124"
                  className="flex items-center gap-4 p-4 rounded-xl border border-gold-200 bg-ivory hover:border-gold hover:shadow-xs transition-all duration-200 group"
                >
                  <div className="w-10 h-10 rounded-full bg-gold-100 flex items-center justify-center group-hover:bg-gold transition-colors">
                    <Phone className="w-5 h-5 text-gold group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <p className="font-body text-xs text-warm-gray">Phone / WhatsApp</p>
                    <p className="font-heading font-semibold text-charcoal">8700810124</p>
                  </div>
                </a>
                <a
                  href="mailto:shrimadhavastrology@gmail.com"
                  className="flex items-center gap-4 p-4 rounded-xl border border-gold-200 bg-ivory hover:border-gold hover:shadow-xs transition-all duration-200 group"
                >
                  <div className="w-10 h-10 rounded-full bg-gold-100 flex items-center justify-center group-hover:bg-gold transition-colors">
                    <Mail className="w-5 h-5 text-gold group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <p className="font-body text-xs text-warm-gray">Email</p>
                    <p className="font-heading font-semibold text-charcoal text-sm">shrimadhavastrology@gmail.com</p>
                  </div>
                </a>
              </div>

              {/* Social */}
              <div>
                <p className="font-body text-sm text-warm-gray mb-3">Follow us on social media</p>
                <div className="flex items-center gap-3">
                  {[
                    { Icon: SiFacebook, label: 'Facebook' },
                    { Icon: SiInstagram, label: 'Instagram' },
                    { Icon: SiYoutube, label: 'YouTube' },
                  ].map(({ Icon, label }) => (
                    <a
                      key={label}
                      href="#"
                      aria-label={label}
                      className="w-10 h-10 rounded-full border-2 border-gold-200 flex items-center justify-center text-gold hover:bg-gold hover:text-white hover:border-gold transition-all duration-200"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <Button
                  asChild
                  className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full px-8"
                >
                  <Link to="/book-consultation">Book Your Consultation Today</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
