// ============================================================
// SECTION 1 - API SETTINGS
// Chooses localhost while developing and Render when hosted.
// ============================================================
const API_BASE_URL =
  (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? 'http://localhost:3000'
    : 'https://m01016510-after-school.onrender.com';

const app = Vue.createApp({
  // ==========================================================
  // SECTION 2 - VUE DATA
  // Reactive values used by the page.
  // ==========================================================
  data() {
    return {
      lessons: [],
      cart: [],
      teachers: [],
      teacherLessons: [],

      searchText: '',
      sortBy: 'topic',
      sortOrder: 'asc',
      selectedTeacherId: '',

      customerName: '',
      customerPhone: '',

      showCart: false,
      loading: false,
      teacherLoading: false,
      submitting: false,

      errorMessage: '',
      teacherError: '',
      confirmationMessage: '',

      searchTimer: null
    };
  },

  // ==========================================================
  // SECTION 3 - COMPUTED PROPERTIES
  // Values automatically recalculated by Vue.
  // ==========================================================
  computed: {
    // Returns a sorted COPY of the lessons array.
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

    // Coursework checkout validation: letters/spaces only.
    validName() {
      return /^[A-Za-z ]+$/.test(this.customerName) &&
        this.customerName.length > 0;
    },

    // Coursework checkout validation: numbers only.
    validPhone() {
      return /^\d+$/.test(this.customerPhone) &&
        this.customerPhone.length > 0;
    },

    // Checkout is enabled only when all required values are valid.
    canCheckout() {
      return this.cart.length > 0 &&
        this.validName &&
        this.validPhone;
    },

    // Adds together the price of every cart item.
    cartTotal() {
      return this.cart.reduce(
        (total, item) => total + Number(item.price),
        0
      );
    }
  },

  methods: {
    // ========================================================
    // SECTION 4 - LESSONS
    // GET /lessons retrieves lesson data from Express/MongoDB.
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
    // Search is performed by Express/MongoDB, not Vue filtering.
    // A short delay gives real-time search while typing.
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
    // Cart changes are temporary until checkout is submitted.
    // ========================================================
    addToCart(lesson) {
      // Do nothing when there are no spaces left.
      if (lesson.space <= 0) return;

      // One click adds one lesson/space to the cart.
      this.cart.push({ ...lesson });

      // Coursework requirement: reduce displayed availability by 1.
      lesson.space -= 1;
    },

    removeFromCart(index) {
      const removed = this.cart[index];

      // Restore one displayed space to the matching lesson.
      const lesson = this.lessons.find(item => item._id === removed._id);

      if (lesson) {
        lesson.space += 1;
      }

      this.cart.splice(index, 1);

      if (this.cart.length === 0) {
        this.showCart = false;
      }
    },

    toggleCart() {
      if (this.cart.length === 0) return;
      this.showCart = !this.showCart;
      this.confirmationMessage = '';
      this.errorMessage = '';
    },

    // ========================================================
    // SECTION 7 - TEACHERS CHALLENGE
    // Loads teachers and lessons associated with a chosen teacher.
    // ========================================================
    async loadTeachers() {
      this.teacherError = '';

      try {
        const response = await fetch(`${API_BASE_URL}/teachers`);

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
    // SECTION 8 - CHECKOUT
    // POST saves the order. PUT saves final lesson spaces.
    // ========================================================
    async checkout() {
      if (!this.canCheckout || this.submitting) return;

      this.submitting = true;
      this.errorMessage = '';
      this.confirmationMessage = '';

      try {
        // Count how many spaces were purchased for each lesson.
        const quantities = {};

        this.cart.forEach(item => {
          quantities[item._id] = (quantities[item._id] || 0) + 1;
        });

        // Build the order required by the MongoDB order collection.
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

        // POST: save the new order in MongoDB Atlas.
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

        // PUT: save the final available space for each purchased lesson.
        for (const lessonId of Object.keys(quantities)) {
          const lesson = this.lessons.find(item => item._id === lessonId);

          if (!lesson) continue;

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
            throw new Error('Order saved, but lesson space update failed');
          }
        }

        // Coursework requirement: show confirmation after checkout.
        this.confirmationMessage = 'Order submitted successfully.';

        // Clear checkout fields after successful submission.
        this.cart = [];
        this.customerName = '';
        this.customerPhone = '';

        // Reload from MongoDB so the screen matches saved data.
        await this.loadLessons();

        this.showCart = false;
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.submitting = false;
      }
    }
  },

  // ==========================================================
  // SECTION 9 - STARTUP
  // Runs when Vue is mounted to #app.
  // ==========================================================
  mounted() {
    this.loadLessons();
    this.loadTeachers();
  }
});

app.mount('#app');
