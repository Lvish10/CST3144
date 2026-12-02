// ============================================================
// SECTION 1 - API SETTINGS
// Local VS Code uses localhost.
// GitHub Pages uses the Render backend.
// ============================================================
const API_BASE_URL =
  (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? 'http://localhost:3000'
    : 'https://m01016510-after-school.onrender.com';

const app = Vue.createApp({
  // ==========================================================
  // SECTION 2 - VUE DATA
  // Temporary page state lives here.
  // Persistent lesson/order/enrolment data lives in MongoDB Atlas.
  // ==========================================================
  data() {
    return {
      lessons: [],
      cart: [],
      teachers: [],
      teacherLessons: [],

      // Required enrolment challenge result per lesson.
      enrolment: {},

      // Extra Atlas-backed "My Enrolments" list.
      myEnrolments: [],
      enrolmentLookupPhone: '',

      searchText: '',
      sortBy: 'topic',
      sortOrder: 'asc',
      selectedTeacherId: '',

      customerName: '',
      customerPhone: '',

      showCart: false,
      showEnrolments: false,

      loading: false,
      teacherLoading: false,
      submitting: false,
      enrolmentLoading: false,
      deEnrolling: false,

      errorMessage: '',
      teacherError: '',
      confirmationMessage: '',
      enrolmentMessage: '',

      searchTimer: null
    };
  },

  // ==========================================================
  // SECTION 3 - COMPUTED PROPERTIES
  // Vue recalculates these automatically when data changes.
  // ==========================================================
  computed: {
    sortedLessons() {
      return [...this.lessons].sort((a, b) => {
        let first = a[this.sortBy];
        let second = b[this.sortBy];

        if (typeof first === 'string') {
          first = first.toLowerCase();
          second = second.toLowerCase();
        }

        if (first < second) return this.sortOrder === 'asc' ? -1 : 1;
        if (first > second) return this.sortOrder === 'asc' ? 1 : -1;

        return 0;
      });
    },

    validName() {
      return /^[A-Za-z ]+$/.test(this.customerName) &&
        this.customerName.length > 0;
    },

    validPhone() {
      return /^\d+$/.test(this.customerPhone) &&
        this.customerPhone.length > 0;
    },

    canCheckout() {
      return this.cart.length > 0 &&
        this.validName &&
        this.validPhone;
    },

    cartTotal() {
      return this.cart.reduce(
        (total, item) => total + Number(item.price),
        0
      );
    },

    myEnrolmentCount() {
      return this.myEnrolments.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      );
    }
  },

  methods: {
    // ========================================================
    // SECTION 4 - LESSONS
    // Required GET fetch.
    // Vue -> GET /lessons -> Express -> MongoDB lesson collection.
    // ========================================================
    imageUrl(filename) {
      return `${API_BASE_URL}/images/${filename}`;
    },

    async loadLessons() {
      this.loading = true;
      this.errorMessage = '';

      try {
        const response = await fetch(`${API_BASE_URL}/lessons`);

        if (!response.ok) {
          throw new Error('Could not load lessons');
        }

        this.lessons = await response.json();
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.loading = false;
      }
    },

    // ========================================================
    // SECTION 5 - SEARCH CHALLENGE
    // Required challenge.
    // Search happens in Express/MongoDB, not Vue filtering.
    // ========================================================
    queueSearch() {
      clearTimeout(this.searchTimer);

      this.searchTimer = setTimeout(() => {
        this.searchLessons();
      }, 350);
    },

    async searchLessons() {
      clearTimeout(this.searchTimer);

      if (!this.searchText.trim()) {
        return this.loadLessons();
      }

      this.loading = true;
      this.errorMessage = '';

      try {
        const response = await fetch(
          `${API_BASE_URL}/search?q=${encodeURIComponent(this.searchText)}`
        );

        if (!response.ok) {
          throw new Error('Search failed');
        }

        this.lessons = await response.json();
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.loading = false;
      }
    },

    clearSearch() {
      this.searchText = '';
      clearTimeout(this.searchTimer);
      this.loadLessons();
    },

    // ========================================================
    // SECTION 6 - CART
    // Required coursework behaviour.
    // Cart is temporary until checkout is submitted to Atlas.
    // ========================================================
    addToCart(lesson) {
      if (lesson.space <= 0) return;

      this.cart.push({ ...lesson });

      // Update every visible copy of that lesson.
      this.changeDisplayedSpace(lesson._id, -1);
    },

    removeFromCart(index) {
      const removed = this.cart[index];

      this.changeDisplayedSpace(removed._id, 1);
      this.cart.splice(index, 1);

      if (this.cart.length === 0) {
        this.showCart = false;
      }
    },

    changeDisplayedSpace(lessonId, amount) {
      const lists = [
        this.lessons,
        this.teacherLessons
      ];

      for (const list of lists) {
        const lesson = list.find(
          item => item._id === lessonId
        );

        if (lesson) {
          lesson.space = Math.max(
            0,
            Number(lesson.space) + amount
          );
        }
      }
    },

    toggleCart() {
      if (this.cart.length === 0) return;

      this.showCart = !this.showCart;
      this.showEnrolments = false;
      this.confirmationMessage = '';
      this.errorMessage = '';
    },

    // ========================================================
    // SECTION 7 - TEACHERS CHALLENGE
    // Required challenge.
    // Teacher information comes from MongoDB Atlas.
    // ========================================================
    async loadTeachers() {
      this.teacherError = '';

      try {
        const response = await fetch(
          `${API_BASE_URL}/teachers`
        );

        if (!response.ok) {
          throw new Error('Could not load teachers');
        }

        this.teachers = await response.json();
      } catch (error) {
        this.teacherError = error.message;
      }
    },

    async loadTeacherLessons() {
      this.teacherLessons = [];
      this.teacherError = '';

      if (!this.selectedTeacherId) return;

      this.teacherLoading = true;

      try {
        const response = await fetch(
          `${API_BASE_URL}/teachers/${this.selectedTeacherId}/lessons`
        );

        if (!response.ok) {
          throw new Error('Could not load teacher lessons');
        }

        this.teacherLessons = await response.json();
      } catch (error) {
        this.teacherError = error.message;
      } finally {
        this.teacherLoading = false;
      }
    },

    // ========================================================
    // SECTION 8 - ENROLMENT CHALLENGE
    // Required challenge route:
    // GET /enrolment/:lessonid
    //
    // The brief does not require a frontend call, but showing it
    // in the interface is a useful extra demonstration.
    // ========================================================
    async loadEnrolment(lessonId) {
      this.errorMessage = '';

      try {
        const response = await fetch(
          `${API_BASE_URL}/enrolment/${lessonId}`
        );

        if (!response.ok) {
          throw new Error('Could not load enrolment');
        }

        const data = await response.json();

        this.enrolment[lessonId] = data.enrolment;
      } catch (error) {
        this.errorMessage = error.message;
      }
    },

    // ========================================================
    // SECTION 9 - CHECKOUT
    // Required POST + PUT fetches.
    //
    // 1. POST /orders saves the order in Atlas.
    // 2. PUT /lessons/:id saves the final available spaces.
    // ========================================================
    async checkout() {
      if (!this.canCheckout || this.submitting) return;

      this.submitting = true;
      this.errorMessage = '';
      this.confirmationMessage = '';

      try {
        const quantities = {};

        this.cart.forEach(item => {
          quantities[item._id] =
            (quantities[item._id] || 0) + 1;
        });

        const order = {
          name: this.customerName,
          phone: this.customerPhone,
          lessonIDs: Object.keys(quantities),
          numberOfSpaces: this.cart.length,
          items: Object.entries(quantities).map(
            ([lessonId, quantity]) => ({
              lessonId,
              quantity
            })
          )
        };

        const orderResponse = await fetch(
          `${API_BASE_URL}/orders`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(order)
          }
        );

        if (!orderResponse.ok) {
          throw new Error('Could not save order');
        }

        // Store the phone temporarily so My Enrolments can
        // immediately read the saved order back FROM ATLAS.
        const checkoutPhone = this.customerPhone;

        for (const lessonId of Object.keys(quantities)) {
          // The lesson can come from the main list OR a teacher card.
          // This matters if the main list is currently filtered by search.
          const lesson =
            this.lessons.find(item => item._id === lessonId) ||
            this.teacherLessons.find(item => item._id === lessonId);

          if (!lesson) {
            throw new Error('Could not find lesson before saving space');
          }

          const updateResponse = await fetch(
            `${API_BASE_URL}/lessons/${lessonId}`,
            {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                space: lesson.space
              })
            }
          );

          if (!updateResponse.ok) {
            throw new Error(
              'Order saved, but lesson space update failed'
            );
          }
        }

        this.confirmationMessage =
          'Order submitted successfully.';

        this.cart = [];
        this.customerName = '';
        this.customerPhone = '';

        await this.loadLessons();

        if (this.selectedTeacherId) {
          await this.loadTeacherLessons();
        }

        // EXTRA:
        // Open My Enrolments and read the order back from Atlas.
        this.enrolmentLookupPhone = checkoutPhone;
        await this.loadMyEnrolments();

        this.showCart = false;
        this.showEnrolments = true;
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.submitting = false;
      }
    },

    // ========================================================
    // SECTION 10 - EXTRA: MY ENROLMENTS
    // Not required by the challenge.
    // Persistent data comes from MongoDB Atlas, NOT localStorage.
    // ========================================================
    toggleEnrolments() {
      this.showEnrolments = !this.showEnrolments;
      this.showCart = false;
      this.errorMessage = '';
      this.enrolmentMessage = '';
    },

    async loadMyEnrolments() {
      this.errorMessage = '';
      this.enrolmentMessage = '';
      this.myEnrolments = [];

      if (!/^\d+$/.test(this.enrolmentLookupPhone)) {
        this.errorMessage =
          'Enter the phone number used during checkout.';
        return;
      }

      this.enrolmentLoading = true;

      try {
        const response = await fetch(
          `${API_BASE_URL}/my-enrolments?phone=${encodeURIComponent(this.enrolmentLookupPhone)}`
        );

        if (!response.ok) {
          throw new Error('Could not load enrolments');
        }

        const data = await response.json();

        this.myEnrolments = data.enrolments;

        if (this.myEnrolments.length === 0) {
          this.enrolmentMessage =
            'No active enrolments were found.';
        }
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.enrolmentLoading = false;
      }
    },

    // ========================================================
    // SECTION 11 - EXTRA: DE-ENROL
    // Removes one purchased slot from the Atlas order and
    // restores one space to the Atlas lesson document.
    // ========================================================
    async deEnrol(item) {
      if (this.deEnrolling) return;

      this.deEnrolling = true;
      this.errorMessage = '';
      this.enrolmentMessage = '';

      try {
        const response = await fetch(
          `${API_BASE_URL}/enrolments/${item.orderId}/${item.lessonId}`,
          {
            method: 'DELETE'
          }
        );

        if (!response.ok) {
          throw new Error('Could not de-enrol');
        }

        this.enrolmentMessage =
          'De-enrolled successfully. One lesson space is available again.';

        // Reload all data from Atlas so the screen is accurate.
        await this.loadMyEnrolments();
        await this.loadLessons();

        if (this.selectedTeacherId) {
          await this.loadTeacherLessons();
        }

        await this.loadEnrolment(item.lessonId);
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.deEnrolling = false;
      }
    }
  },

  // ==========================================================
  // SECTION 12 - STARTUP
  // Load initial lesson and teacher data when Vue starts.
  // ==========================================================
  mounted() {
    this.loadLessons();
    this.loadTeachers();
  }
});

app.mount('#app');
