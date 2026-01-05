import { createI18n } from 'vue-i18n'

// Translation messages
const messages = {
      en: {
            nav: {
                  home: 'Home',
                  shop: 'Shop',
                  services: 'Services',
                  about: 'About Us',
                  contact: 'Contact',
                  cart: 'Cart'
            },
            hero: {
                  welcome: 'Welcome to',
                  subtitle: 'Your one-stop destination for',
                  accessories: 'premium car accessories',
                  and: 'and',
                  professionalServices: 'professional automotive services',
                  shopBtn: 'Shop Accessories',
                  bookBtn: 'Book Service',
                  stats: {
                        products: 'Products',
                        clients: 'Happy Clients',
                        experience: 'Years Experience',
                        rating: 'Rating'
                  }
            },
            features: {
                  title: 'Why Choose',
                  brandName: 'Yacine Autox?',
                  premium: {
                        title: 'Premium Accessories',
                        desc: 'High-quality parts and accessories for all vehicle makes and models'
                  },
                  expert: {
                        title: 'Expert Service',
                        desc: 'Professional oil change and maintenance by certified technicians'
                  },
                  fast: {
                        title: 'Fast & Reliable',
                        desc: 'Quick turnaround times without compromising on quality'
                  },
                  prices: {
                        title: 'Best Prices',
                        desc: 'Competitive pricing on products and services'
                  }
            },
            categories: {
                  title: 'Shop by',
                  category: 'Category',
                  subtitle: 'Find the perfect accessories for your vehicle',
                  exterior: 'Exterior',
                  interior: 'Interior',
                  lighting: 'Lighting',
                  performance: 'Performance',
                  wheels: 'Wheels',
                  audio: 'Audio'
            },
            cta: {
                  ready: 'Ready to Upgrade Your Ride?',
                  subtitle: 'Get started with our premium products or book your next service appointment today',
                  browse: 'Browse Products',
                  schedule: 'Schedule Service'
            },
            shop: {
                  title: 'Shop',
                  accessories: 'Accessories',
                  subtitle: 'Premium car parts and accessories for all makes and models',
                  search: 'Search Products',
                  searchPlaceholder: 'Search by name...',
                  category: 'Category',
                  make: 'Make',
                  sortBy: 'Sort By',
                  priceRange: 'Price Range',
                  resetFilters: 'Reset Filters',
                  showing: 'Showing',
                  products: 'product(s)',
                  noResults: 'No Products Found',
                  noResultsDesc: 'Try adjusting your filters to find what you\'re looking for',
                  add: 'Add',
                  all: 'All'
            },
            product: {
                  keyFeatures: 'Key Features',
                  addToCart: 'Add to Cart',
                  make: 'Make',
                  id: 'ID',
                  notFound: 'Product Not Found',
                  returnToShop: 'Return to Shop',
                  reviews: 'reviews'
            },
            services: {
                  title: 'Automotive',
                  services: 'Services',
                  subtitle: 'Professional oil change and maintenance services',
                  bookNow: 'Book Now',
                  duration: 'Duration',
                  price: 'Price',
                  location: 'Our Location',
                  hours: 'Opening Hours',
                  address: 'Address',
                  phone: 'Phone',
                  email: 'Email',
                  proTip: 'Pro Tip:',
                  tipText: 'Book your appointment online to skip the wait and get priority service!',
                  items: {
                        basic: { name: 'Basic Oil Change', desc: 'Standard oil change with conventional oil and new filter', features: ['Oil drain & refill', 'New oil filter', 'Fluid level check'] },
                        synthetic: { name: 'Synthetic Oil Change', desc: 'Premium synthetic oil change for better engine protection', features: ['Synthetic oil', 'Premium filter', 'Fluid level check', 'Tire pressure check'] },
                        full: { name: 'Full Service Package', desc: 'Comprehensive maintenance including oil change and inspection', features: ['Synthetic oil change', 'Multi-point inspection', 'Brake check', 'Battery test', 'Tire rotation'] }
                  }
            },
            booking: {
                  title: 'Book Your',
                  appointment: 'Appointment',
                  subtitle: 'Fill out the form below and we\'ll confirm your booking',
                  confirmed: 'Booking Confirmed!',
                  confirmedMsg: 'We\'ll send you a confirmation email shortly.',
                  service: 'Service Type',
                  selectService: 'Select a service',
                  name: 'Full Name',
                  namePlaceholder: 'John Doe',
                  emailPlaceholder: "john{'@'}example.com",
                  phoneNumber: 'Phone Number',
                  phonePlaceholder: '+213 540 789 345',
                  date: 'Preferred Date',
                  time: 'Preferred Time',
                  selectTime: 'Select time',
                  vehicleDetails: 'Vehicle Details',
                  makePlaceholder: 'Toyota',
                  model: 'Model',
                  modelPlaceholder: 'Camry',
                  year: 'Year',
                  selectYear: 'Select year',
                  licensePlate: 'License Plate',
                  platePlaceholder: 'ABC-1234',
                  notes: 'Additional Notes',
                  notesPlaceholder: 'Any specific concerns or requests?',
                  confirm: 'Confirm Booking',
                  processing: 'Processing...'
            },
            cart: {
                  title: 'Shopping',
                  cart: 'Cart',
                  subtitle: 'Review your items and proceed to checkout',
                  empty: 'Your Cart is Empty',
                  emptyDesc: 'Add some amazing products to get started!',
                  startShopping: 'Start Shopping',
                  subtotal: 'Subtotal',
                  shipping: 'Shipping',
                  free: 'FREE',
                  tax: 'Tax (estimate)',
                  total: 'Total',
                  checkout: 'Proceed to Checkout',
                  continueShopping: 'Continue Shopping',
                  promoCode: 'Promo Code',
                  enterCode: 'Enter code',
                  apply: 'Apply',
                  clearCart: 'Clear Cart',
                  items: 'Items',
                  successTitle: 'Order Placed Successfully!',
                  successMsg: 'Thank you for your purchase, {name}.<br>We will contact you shortly at {phone} to confirm detailed delivery.',
                  orderRef: 'Order Reference',
                  saveRef: 'Please save this reference number.',
                  summary: 'Order Summary',
                  calculated: 'CALCULATED AT CHECKOUT',
                  baseRate: 'Base rate for selected Wilaya',
                  homeFee: '(+20% Home Delivery Fee)',
                  cod: 'Cash on Delivery',
                  codDesc: 'Pay comfortably when you receive your order.',
                  shippingInfo: 'Shipping Information',
                  contactDetails: 'Contact Details',
                  deliveryAddress: 'Delivery Address',
                  wilaya: 'Wilaya',
                  selectWilaya: 'Select Wilaya',
                  commune: 'Commune (Baladiya)',
                  selectCommune: 'Select Commune',
                  deliveryMethod: 'Delivery Method',
                  stopDesk: 'Stop Desk',
                  stopDeskDesc: 'Pick up at agency',
                  homeDelivery: 'Home Delivery',
                  extraFee: '+20% Extra Fee',
                  addressPlaceholder: 'Street, Building, Floor...',
                  notesPlaceholder: 'Any special instructions for delivery...',
                  confirmOrder: 'Confirm Order',
                  phoneNumber: 'Phone Number',
                  name: 'Full Name',
                  address: 'Address',
                  notes: 'Order Notes (Optional)'
            },
            about: {
                  title: 'About',
                  subtitle: 'Your trusted partner in automotive excellence since 2013',
                  story: 'Our Story',
                  mission: 'Our Mission',
                  missionQuote: 'To make quality automotive care accessible to everyone',
                  values: 'Our',
                  valuesTitle: 'Values',
                  team: 'Meet Our',
                  teamTitle: 'Team',
                  teamSubtitle: 'The people who make it all happen',
                  ready: 'Ready to Experience the Yacine Autox Difference?',
                  readySubtitle: 'Join thousands of satisfied customers who trust us with their vehicles',
                  storyText: {
                        p1: 'Founded in 2013, Yacine Autox started as a small garage with a big dream: to provide car enthusiasts and everyday drivers with access to premium automotive products and expert service they can trust.',
                        p2: "Over the years, we've grown from a single-bay shop to a comprehensive automotive destination, serving thousands of satisfied customers. Our commitment to quality, fair pricing, and exceptional customer service has made us a trusted name in the community.",
                        p3: 'Today, we offer an extensive range of accessories and professional maintenance services, all backed by our dedication to automotive excellence.'
                  },
                  missionText: {
                        intro: "We believe that every vehicle deserves the best care, and every driver deserves transparency and honesty. That's why we:",
                        list: ['Source only the highest quality parts and accessories', 'Provide transparent, upfront pricing with no hidden fees', 'Employ certified technicians who love what they do', 'Build lasting relationships with our customers']
                  },
                  valuesList: {
                        quality: { title: 'Quality First', desc: 'We never compromise on the quality of our products and services' },
                        customer: { title: 'Customer Focus', desc: 'Your satisfaction is our top priority' },
                        fair: { title: 'Fair Pricing', desc: 'Competitive prices without hidden fees' },
                        expert: { title: 'Expert Team', desc: 'Certified professionals with years of experience' }
                  },
                  roles: {
                        founder: 'Founder & CEO',
                        mechanic: 'Head Mechanic',
                        service: 'Customer Service',
                        parts: 'Parts Specialist'
                  }
            },
            contact: {
                  title: 'Get In',
                  touch: 'Touch',
                  subtitle: 'We\'d love to hear from you. Reach out to us anytime!',
                  sendMessage: 'Send Us a Message',
                  messageSent: 'Message Sent!',
                  sentMsg: 'We\'ll get back to you as soon as possible.',
                  yourName: 'Your Name',
                  subject: 'Subject',
                  selectSubject: 'Select a subject',
                  general: 'General Inquiry',
                  product: 'Product Question',
                  serviceInquiry: 'Service Inquiry',
                  complaint: 'Complaint',
                  other: 'Other',
                  message: 'Message',
                  messagePlaceholder: 'How can we help you?',
                  send: 'Send Message',
                  sending: 'Sending...',
                  contactInfo: 'Contact Information',
                  followUs: 'Follow Us'
            },
            footer: {
                  description: 'Your trusted destination for premium car accessories and professional automotive services.',
                  quickLinks: 'Quick Links',
                  contactUs: 'Contact Us',
                  openingHours: 'Opening Hours',
                  weekdays: 'Saturday - Thursday',
                  friday: 'Friday',
                  sunday: 'Sunday',
                  closed: 'Closed',
                  rights: 'All rights reserved.',
                  privacy: 'Privacy Policy',
                  terms: 'Terms of Service'
            },
            common: {
                  required: '*'
            }
      },

      fr: {
            nav: {
                  home: 'Accueil',
                  shop: 'Boutique',
                  services: 'Services',
                  about: 'À Propos',
                  contact: 'Contact',
                  cart: 'Panier'
            },
            hero: {
                  welcome: 'Bienvenue chez',
                  subtitle: 'Votre destination unique pour',
                  accessories: 'accessoires auto premium',
                  and: 'et',
                  professionalServices: 'services automobiles professionnels',
                  shopBtn: 'Acheter Accessoires',
                  bookBtn: 'Réserver Service',
                  stats: {
                        products: 'Produits',
                        clients: 'Clients Satisfaits',
                        experience: 'Ans d\'Expérience',
                        rating: 'Note'
                  }
            },
            features: {
                  title: 'Pourquoi Choisir',
                  brandName: 'Yacine Autox?',
                  premium: {
                        title: 'Accessoires Premium',
                        desc: 'Pièces et accessoires de haute qualité pour toutes les marques et modèles'
                  },
                  expert: {
                        title: 'Service Expert',
                        desc: 'Vidange et entretien professionnels par des techniciens certifiés'
                  },
                  fast: {
                        title: 'Rapide & Fiable',
                        desc: 'Délais d\'exécution rapides sans compromettre la qualité'
                  },
                  prices: {
                        title: 'Meilleurs Prix',
                        desc: 'Prix compétitifs sur les produits et services'
                  }
            },
            categories: {
                  title: 'Acheter par',
                  category: 'Catégorie',
                  subtitle: 'Trouvez les accessoires parfaits pour votre véhicule',
                  exterior: 'Extérieur',
                  interior: 'Intérieur',
                  lighting: 'Éclairage',
                  performance: 'Performance',
                  wheels: 'Roues',
                  audio: 'Audio'
            },
            cta: {
                  ready: 'Prêt à Améliorer Votre Voiture?',
                  subtitle: 'Commencez avec nos produits premium ou réservez votre prochain rendez-vous de service',
                  browse: 'Parcourir Produits',
                  schedule: 'Planifier Service'
            },
            shop: {
                  title: 'Boutique',
                  accessories: 'Accessoires',
                  subtitle: 'Pièces et accessoires auto premium pour toutes marques et modèles',
                  search: 'Rechercher Produits',
                  searchPlaceholder: 'Rechercher par nom...',
                  category: 'Catégorie',
                  make: 'Marque',
                  sortBy: 'Trier Par',
                  priceRange: 'Gamme de Prix',
                  resetFilters: 'Réinitialiser Filtres',
                  showing: 'Affichage',
                  products: 'produit(s)',
                  noResults: 'Aucun Produit Trouvé',
                  noResultsDesc: 'Essayez d\'ajuster vos filtres pour trouver ce que vous cherchez',
                  add: 'Ajouter',
                  all: 'Tout'
            },
            product: {
                  keyFeatures: 'Caractéristiques Clés',
                  addToCart: 'Ajouter au Panier',
                  make: 'Marque',
                  id: 'ID',
                  notFound: 'Produit Non Trouvé',
                  returnToShop: 'Retour à la Boutique',
                  reviews: 'avis'
            },
            services: {
                  title: 'Services',
                  services: 'Automobiles',
                  subtitle: 'Services professionnels de vidange et d\'entretien',
                  bookNow: 'Réserver',
                  duration: 'Durée',
                  price: 'Prix',
                  location: 'Notre Emplacement',
                  hours: 'Heures d\'Ouverture',
                  address: 'Adresse',
                  phone: 'Téléphone',
                  email: 'Email',
                  proTip: 'Conseil Pro:',
                  tipText: 'Réservez votre rendez-vous en ligne pour éviter l\'attente et obtenir un service prioritaire!',
                  items: {
                        basic: { name: 'Vidange Standard', desc: 'Vidange standard avec huile conventionnelle et nouveau filtre', features: ['Vidange et remplissage', 'Nouveau filtre à huile', 'Vérification des niveaux'] },
                        synthetic: { name: 'Vidange Synthétique', desc: 'Vidange synthétique premium pour une meilleure protection moteur', features: ['Huile synthétique', 'Filtre premium', 'Vérification des niveaux', 'Pression des pneus'] },
                        full: { name: 'Forfait Intégral', desc: 'Entretien complet incluant vidange et inspection', features: ['Vidange synthétique', 'Inspection multi-points', 'Vérification freins', 'Test batterie', 'Rotation pneus'] }
                  }
            },
            booking: {
                  title: 'Réservez Votre',
                  appointment: 'Rendez-vous',
                  subtitle: 'Remplissez le formulaire ci-dessous et nous confirmerons votre réservation',
                  confirmed: 'Réservation Confirmée!',
                  confirmedMsg: 'Nous vous enverrons un email de confirmation sous peu.',
                  service: 'Type de Service',
                  selectService: 'Sélectionner un service',
                  name: 'Nom Complet',
                  namePlaceholder: 'Jean Dupont',
                  emailPlaceholder: "jean{'@'}exemple.com",
                  phoneNumber: 'Numéro de Téléphone',
                  phonePlaceholder: '+33 1 23 45 67 89',
                  date: 'Date Préférée',
                  time: 'Heure Préférée',
                  selectTime: 'Sélectionner l\'heure',
                  vehicleDetails: 'Détails du Véhicule',
                  makePlaceholder: 'Renault',
                  model: 'Modèle',
                  modelPlaceholder: 'Clio',
                  year: 'Année',
                  selectYear: 'Sélectionner l\'année',
                  licensePlate: 'Plaque d\'Immatriculation',
                  platePlaceholder: 'AB-123-CD',
                  notes: 'Notes Additionnelles',
                  notesPlaceholder: 'Des préoccupations ou demandes spécifiques?',
                  confirm: 'Confirmer Réservation',
                  processing: 'Traitement...'
            },
            cart: {
                  title: 'Panier',
                  cart: 'd\'Achat',
                  subtitle: 'Vérifiez vos articles et procédez au paiement',
                  empty: 'Votre Panier est Vide',
                  emptyDesc: 'Ajoutez des produits étonnants pour commencer!',
                  startShopping: 'Commencer Achats',
                  subtotal: 'Sous-total',
                  shipping: 'Livraison',
                  free: 'GRATUITE',
                  tax: 'Taxe (estimation)',
                  total: 'Total',
                  checkout: 'Procéder au Paiement',
                  continueShopping: 'Continuer Achats',
                  promoCode: 'Code Promo',
                  enterCode: 'Entrer le code',
                  apply: 'Appliquer',
                  clearCart: 'Vider Panier',
                  items: 'Articles',
                  successTitle: 'Commande Passée avec Succès !',
                  successMsg: 'Merci pour votre achat, {name}.<br>Nous vous contacterons bientôt au {phone} pour confirmer la livraison détaillée.',
                  orderRef: 'Référence de Commande',
                  saveRef: 'Veuillez conserver ce numéro de référence.',
                  summary: 'Résumé de la Commande',
                  calculated: 'CALCULÉ AU PAIEMENT',
                  baseRate: 'Tarif de base pour la Wilaya sélectionnée',
                  homeFee: '(+20% Frais de Livraison à Domicile)',
                  cod: 'Paiement à la Livraison',
                  codDesc: 'Payez confortablement à la réception de votre commande.',
                  shippingInfo: 'Informations de Livraison',
                  contactDetails: 'Détails de Contact',
                  deliveryAddress: 'Adresse de Livraison',
                  wilaya: 'Wilaya',
                  selectWilaya: 'Sélectionner Wilaya',
                  commune: 'Commune (Baladiya)',
                  selectCommune: 'Sélectionner Commune',
                  deliveryMethod: 'Méthode de Livraison',
                  stopDesk: 'Stop Desk',
                  stopDeskDesc: 'Récupérer en agence',
                  homeDelivery: 'Livraison à Domicile',
                  extraFee: '+20% Frais Supplémentaires',
                  addressPlaceholder: 'Rue, Bâtiment, Étage...',
                  notesPlaceholder: 'Instructions spéciales pour la livraison...',
                  confirmOrder: 'Confirmer la Commande',
                  phoneNumber: 'Numéro de Téléphone',
                  name: 'Nom Complet',
                  address: 'Adresse',
                  notes: 'Notes de Commande (Optionnel)'
            },
            about: {
                  title: 'À Propos',
                  subtitle: 'Votre partenaire de confiance en excellence automobile depuis 2013',
                  story: 'Notre Histoire',
                  mission: 'Notre Mission',
                  missionQuote: 'Rendre les soins automobiles de qualité accessibles à tous',
                  values: 'Nos',
                  valuesTitle: 'Valeurs',
                  team: 'Rencontrez Notre',
                  teamTitle: 'Équipe',
                  teamSubtitle: 'Les personnes qui font tout fonctionner',
                  ready: 'Prêt à Découvrir la Différence Yacine Autox?',
                  readySubtitle: 'Rejoignez des milliers de clients satisfaits qui nous font confiance',
                  storyText: {
                        p1: "Fondée en 2013, Yacine Autox a commencé comme un petit garage avec un grand rêve : fournir aux passionnés d'automobile et aux conducteurs quotidiens un accès à des produits automobiles haut de gamme et un service expert de confiance.",
                        p2: "Au fil des ans, nous sommes passés d'un atelier à une seule baie à une destination automobile complète, servant des milliers de clients satisfaits. Notre engagement envers la qualité, les prix justes et un service client exceptionnel a fait de nous un nom de confiance.",
                        p3: "Aujourd'hui, nous proposons une vaste gamme d'accessoires et de services d'entretien professionnels, tous soutenus par notre dévouement à l'excellence automobile."
                  },
                  missionText: {
                        intro: "Nous croyons que chaque véhicule mérite les meilleurs soins et que chaque conducteur mérite transparence et honnêteté. C'est pourquoi nous :",
                        list: ['Ne sourçons que des pièces de la plus haute qualité', 'Fournissons des prix transparents sans frais cachés', 'Employons des techniciens certifiés passionnés', 'Construisons des relations durables avec nos clients']
                  },
                  valuesList: {
                        quality: { title: 'Qualité d\'abord', desc: 'Nous ne faisons jamais de compromis sur la qualité de nos produits et services' },
                        customer: { title: 'Focus Client', desc: 'Votre satisfaction est notre priorité absolue' },
                        fair: { title: 'Prix Justes', desc: 'Prix compétitifs sans frais cachés' },
                        expert: { title: 'Équipe Experte', desc: 'Professionnels certifiés avec des années d\'expérience' }
                  },
                  roles: {
                        founder: 'Fondateur & PDG',
                        mechanic: 'Chef Mécanicien',
                        service: 'Service Client',
                        parts: 'Spécialiste Pièces'
                  }
            },
            contact: {
                  title: 'Contactez',
                  touch: 'Nous',
                  subtitle: 'Nous aimerions avoir de vos nouvelles. Contactez-nous à tout moment!',
                  sendMessage: 'Envoyez-nous un Message',
                  messageSent: 'Message Envoyé!',
                  sentMsg: 'Nous vous répondrons dès que possible.',
                  yourName: 'Votre Nom',
                  subject: 'Sujet',
                  selectSubject: 'Sélectionner un sujet',
                  general: 'Demande Générale',
                  product: 'Question Produit',
                  serviceInquiry: 'Demande Service',
                  complaint: 'Réclamation',
                  other: 'Autre',
                  message: 'Message',
                  messagePlaceholder: 'Comment pouvons-nous vous aider?',
                  send: 'Envoyer Message',
                  sending: 'Envoi...',
                  contactInfo: 'Informations de Contact',
                  followUs: 'Suivez-Nous'
            },
            footer: {
                  description: 'Votre destination de confiance pour les accessoires auto premium et les services automobiles professionnels.',
                  quickLinks: 'Liens Rapides',
                  contactUs: 'Contactez-Nous',
                  openingHours: 'Heures d\'Ouverture',
                  weekdays: 'Samedi - Jeudi',
                  friday: 'Vendredi',
                  sunday: 'Dimanche',
                  closed: 'Fermé',
                  rights: 'Tous droits réservés.',
                  privacy: 'Politique de Confidentialité',
                  terms: 'Conditions d\'Utilisation'
            },
            common: {
                  required: '*'
            }
      },

      ar: {
            nav: {
                  home: 'الرئيسية',
                  shop: 'المتجر',
                  services: 'الخدمات',
                  about: 'من نحن',
                  contact: 'اتصل بنا',
                  cart: 'السلة'
            },
            hero: {
                  welcome: 'مرحباً بكم في',
                  subtitle: 'وجهتكم الشاملة لـ',
                  accessories: 'إكسسوارات السيارات المميزة',
                  and: 'و',
                  professionalServices: 'خدمات السيارات الاحترافية',
                  shopBtn: 'تسوق الإكسسوارات',
                  bookBtn: 'احجز خدمة',
                  stats: {
                        products: 'منتج',
                        clients: 'عميل سعيد',
                        experience: 'سنوات خبرة',
                        rating: 'تقييم'
                  }
            },
            features: {
                  title: 'لماذا تختار',
                  brandName: 'ياسين أوتوكس؟',
                  premium: {
                        title: 'إكسسوارات مميزة',
                        desc: 'قطع غيار وإكسسوارات عالية الجودة لجميع ماركات وموديلات السيارات'
                  },
                  expert: {
                        title: 'خدمة خبراء',
                        desc: 'تغيير زيت وصيانة احترافية من قبل فنيين معتمدين'
                  },
                  fast: {
                        title: 'سريع وموثوق',
                        desc: 'أوقات إنجاز سريعة دون المساس بالجودة'
                  },
                  prices: {
                        title: 'أفضل الأسعار',
                        desc: 'أسعار تنافسية على المنتجات والخدمات'
                  }
            },
            categories: {
                  title: 'تسوق حسب',
                  category: 'الفئة',
                  subtitle: 'اعثر على الإكسسوارات المثالية لسيارتك',
                  exterior: 'خارجي',
                  interior: 'داخلي',
                  lighting: 'إضاءة',
                  performance: 'أداء',
                  wheels: 'عجلات',
                  audio: 'صوتيات'
            },
            cta: {
                  ready: 'جاهز لترقية سيارتك؟',
                  subtitle: 'ابدأ بمنتجاتنا المميزة أو احجز موعد الخدمة التالي اليوم',
                  browse: 'تصفح المنتجات',
                  schedule: 'جدولة الخدمة'
            },
            shop: {
                  title: 'متجر',
                  accessories: 'الإكسسوارات',
                  subtitle: 'قطع غيار وإكسسوارات سيارات مميزة لجميع الماركات والموديلات',
                  search: 'بحث المنتجات',
                  searchPlaceholder: 'ابحث بالاسم...',
                  category: 'الفئة',
                  make: 'الماركة',
                  sortBy: 'ترتيب حسب',
                  priceRange: 'نطاق السعر',
                  resetFilters: 'إعادة تعيين الفلاتر',
                  showing: 'عرض',
                  products: 'منتج',
                  noResults: 'لم يتم العثور على منتجات',
                  noResultsDesc: 'حاول تعديل الفلاتر للعثور على ما تبحث عنه',
                  add: 'إضافة',
                  all: 'الكل'
            },
            product: {
                  keyFeatures: 'الميزات الرئيسية',
                  addToCart: 'أضف إلى السلة',
                  make: 'الماركة',
                  id: 'المعرف',
                  notFound: 'المنتج غير موجود',
                  returnToShop: 'العودة للمتجر',
                  reviews: 'مراجعات'
            },
            services: {
                  title: 'خدمات',
                  services: 'السيارات',
                  subtitle: 'خدمات تغيير الزيت والصيانة الاحترافية',
                  bookNow: 'احجز الآن',
                  duration: 'المدة',
                  price: 'السعر',
                  location: 'موقعنا',
                  hours: 'ساعات العمل',
                  address: 'العنوان',
                  phone: 'الهاتف',
                  email: 'البريد الإلكتروني',
                  proTip: 'نصيحة احترافية:',
                  tipText: 'احجز موعدك عبر الإنترنت لتجنب الانتظار والحصول على خدمة ذات أولوية!',
                  items: {
                        basic: { name: 'تغيير زيت أساسي', desc: 'تغيير زيت قياسي بزيت تقليدي وفلتر جديد', features: ['تفريغ وإعادة تعبئة الزيت', 'فلتر زيت جديد', 'فحص مستويات السوائل'] },
                        synthetic: { name: 'تغيير زيت تخليقي', desc: 'تغيير زيت تخليقي ممتاز لحماية أفضل للمحرك', features: ['زيت تخليقي', 'فلتر ممتاز', 'فحص مستويات السوائل', 'فحص ضغط الإطارات'] },
                        full: { name: 'باقة الخدمة الكاملة', desc: 'صيانة شاملة تشمل تغيير الزيت والفحص', features: ['تغيير زيت تخليقي', 'فحص متعدد النقاط', 'فحص الفرامل', 'اختبار البطارية', 'تدوير الإطارات'] }
                  }
            },
            booking: {
                  title: 'احجز',
                  appointment: 'موعدك',
                  subtitle: 'املأ النموذج أدناه وسنؤكد حجزك',
                  confirmed: 'تم تأكيد الحجز!',
                  confirmedMsg: 'سنرسل لك رسالة تأكيد عبر البريد الإلكتروني قريباً.',
                  service: 'نوع الخدمة',
                  selectService: 'اختر خدمة',
                  name: 'الاسم الكامل',
                  namePlaceholder: 'أحمد محمد',
                  emailPlaceholder: "ahmed{'@'}example.com",
                  phoneNumber: 'رقم الهاتف',
                  phonePlaceholder: '+966 50 123 4567',
                  date: 'التاريخ المفضل',
                  time: 'الوقت المفضل',
                  selectTime: 'اختر الوقت',
                  vehicleDetails: 'تفاصيل السيارة',
                  makePlaceholder: 'تويوتا',
                  model: 'الموديل',
                  modelPlaceholder: 'كامري',
                  year: 'السنة',
                  selectYear: 'اختر السنة',
                  licensePlate: 'لوحة الترخيص',
                  platePlaceholder: 'أ ب ج ١٢٣٤',
                  notes: 'ملاحظات إضافية',
                  notesPlaceholder: 'أي مخاوف أو طلبات محددة؟',
                  confirm: 'تأكيد الحجز',
                  processing: 'جارٍ المعالجة...'
            },
            cart: {
                  title: 'سلة',
                  cart: 'التسوق',
                  subtitle: 'راجع عناصرك وتابع إلى الدفع',
                  empty: 'سلتك فارغة',
                  emptyDesc: 'أضف بعض المنتجات الرائعة للبدء!',
                  startShopping: 'ابدأ التسوق',
                  subtotal: 'المجموع الفرعي',
                  shipping: 'الشحن',
                  free: 'مجاني',
                  tax: 'الضريبة (تقدير)',
                  total: 'المجموع',
                  checkout: 'متابعة الدفع',
                  continueShopping: 'متابعة التسوق',
                  promoCode: 'رمز ترويجي',
                  enterCode: 'أدخل الرمز',
                  apply: 'تطبيق',
                  clearCart: 'إفراغ السلة',
                  items: 'عناصر',
                  successTitle: 'تم تقديم الطلب بنجاح!',
                  successMsg: 'شكراً لشرائكم، {name}.<br>سنتصل بكم قريباً على {phone} لتأكيد تفاصيل التوصيل.',
                  orderRef: 'مرجع الطلب',
                  saveRef: 'يرجى حفظ هذا الرقم المرجعي.',
                  summary: 'ملخص الطلب',
                  calculated: 'يتم حسابه عند الدفع',
                  baseRate: 'السعر الأساسي للولاية المختارة',
                  homeFee: '(+20% رسوم توصيل للمنزل)',
                  cod: 'الدفع عند الاستلام',
                  codDesc: 'ادفع عند استلام طلبك.',
                  shippingInfo: 'معلومات التوصيل',
                  contactDetails: 'معلومات الاتصال',
                  deliveryAddress: 'عنوان التوصيل',
                  wilaya: 'الولاية',
                  selectWilaya: 'اختر الولاية',
                  commune: 'البلدية',
                  selectCommune: 'اختر البلدية',
                  deliveryMethod: 'طريقة التوصيل',
                  stopDesk: 'استلام من المكتب',
                  stopDeskDesc: 'الاستلام في الوكالة',
                  homeDelivery: 'توصيل للمنزل',
                  extraFee: '+20% رسوم إضافية',
                  addressPlaceholder: 'الشارع، المبنى، الطابق...',
                  notesPlaceholder: 'أي تعليمات خاصة للتوصيل...',
                  confirmOrder: 'تأكيد الطلب',
                  phoneNumber: 'رقم الهاتف',
                  name: 'الاسم الكامل',
                  address: 'العنوان',
                  notes: 'ملاحظات الطلب (اختياري)'
            },
            about: {
                  title: 'من نحن',
                  subtitle: 'شريككم الموثوق في التميز في مجال السيارات منذ 2013',
                  story: 'قصتنا',
                  mission: 'مهمتنا',
                  missionQuote: 'جعل رعاية السيارات عالية الجودة متاحة للجميع',
                  values: 'قيمنا',
                  valuesTitle: '',
                  team: 'تعرف على',
                  teamTitle: 'فريقنا',
                  teamSubtitle: 'الأشخاص الذين يجعلون كل شيء يحدث',
                  ready: 'جاهز لتجربة فرق ياسين أوتوكس؟',
                  readySubtitle: 'انضم إلى آلاف العملاء الراضين الذين يثقون بنا مع سياراتهم',
                  storyText: {
                        p1: 'تأسست ياسين أوتوكس في عام 2013 كمرآب صغير بحلم كبير: توفير منتجات سيارات مميزة وخدمة خبراء يمكن الوثوق بها لعشاق السيارات والسائقين.',
                        p2: 'على مر السنين، نمونا من ورشة صغيرة إلى وجهة شاملة للسيارات، نخدم آلاف العملاء الراضين. التزامنا بالجودة، والأسعار العادلة، وخدمة العملاء الاستثنائية جعل منا اسماً موثوقاً.',
                        p3: 'اليوم، نقدم مجموعة واسعة من الإكسسوارات وخدمات الصيانة الاحترافية، مدعومة بتفانينا في التميز في مجال السيارات.'
                  },
                  missionText: {
                        intro: 'نؤمن بأن كل مركبة تستحق أفضل رعاية، وأن كل سائق يستحق الشفافية والصدق. لهذا السبب نحن:',
                        list: ['نورد فقط قطع الغيار عالية الجودة', 'نقدم أسعاراً شفافة دون رسوم خفية', 'نوظف فنيين معتمدين يحبون عملهم', 'نبني علاقات دائمة مع عملائنا']
                  },
                  valuesList: {
                        quality: { title: 'الجودة أولاً', desc: 'لا نساوم أبداً على جودة منتجاتنا وخدماتنا' },
                        customer: { title: 'التركيز على العميل', desc: 'رضاكم هو أولويتنا القصوى' },
                        fair: { title: 'أسعار عادلة', desc: 'أسعار تنافسية دون رسوم خفية' },
                        expert: { title: 'فريق خبير', desc: 'محترفون معتمدون ذوو سنوات من الخبرة' }
                  },
                  roles: {
                        founder: 'مؤسس ومدير تنفيذي',
                        mechanic: 'كبير الميكانيكيين',
                        service: 'خدمة العملاء',
                        parts: 'أخصائي قطع الغيار'
                  }
            },
            contact: {
                  title: 'تواصل',
                  touch: 'معنا',
                  subtitle: 'نود أن نسمع منك. تواصل معنا في أي وقت!',
                  sendMessage: 'أرسل لنا رسالة',
                  messageSent: 'تم إرسال الرسالة!',
                  sentMsg: 'سنعاود الاتصال بك في أقرب وقت ممكن.',
                  yourName: 'اسمك',
                  subject: 'الموضوع',
                  selectSubject: 'اختر موضوعاً',
                  general: 'استفسار عام',
                  product: 'سؤال عن منتج',
                  serviceInquiry: 'استفسار عن خدمة',
                  complaint: 'شكوى',
                  other: 'أخرى',
                  message: 'الرسالة',
                  messagePlaceholder: 'كيف يمكننا مساعدتك؟',
                  send: 'إرسال الرسالة',
                  sending: 'جارٍ الإرسال...',
                  contactInfo: 'معلومات الاتصال',
                  followUs: 'تابعنا'
            },
            footer: {
                  description: 'وجهتكم الموثوقة لإكسسوارات السيارات المميزة والخدمات الاحترافية.',
                  quickLinks: 'روابط سريعة',
                  contactUs: 'اتصل بنا',
                  openingHours: 'ساعات العمل',
                  weekdays: 'السبت - الخميس',
                  friday: 'الجمعة',
                  sunday: 'الأحد',
                  closed: 'مغلق',
                  rights: 'جميع الحقوق محفوظة.',
                  privacy: 'سياسة الخصوصية',
                  terms: 'شروط الخدمة'
            },
            common: {
                  required: '*'
            }
      }
}

// Get browser language or default to English
const getBrowserLocale = () => {
      const savedLocale = localStorage.getItem('locale')
      if (savedLocale) return savedLocale

      const browserLang = navigator.language.split('-')[0]
      return ['en', 'fr', 'ar'].includes(browserLang) ? browserLang : 'en'
}

export const i18n = createI18n({
      legacy: false,
      locale: getBrowserLocale(),
      fallbackLocale: 'en',
      messages
})
