<template>
  <div class="auth-wrapper">
    <div class="auth-card">
      <!-- LEFT: Logo + Text + Toggle -->
      <div class="auth-left">
        <img src="@/assets/logo.png" alt="Logo" class="logo mb-3" />
        <h1 class="gradient-text mb-2">RoadGuard</h1>
        <p class="text-white-50 mb-4">
          Securely access real-time safety features
        </p>
        <div class="toggle-btns">
          <button
            class="btn btn-link"
            :class="{ active: isLogin }"
            @click="toggleForm(true)"
          >
            Login
          </button>
          <button
            class="btn btn-link"
            :class="{ active: !isLogin }"
            @click="toggleForm(false)"
          >
            Sign Up
          </button>
        </div>
      </div>

      <!-- RIGHT: Form -->
      <div class="auth-right">
        <transition name="slide-fade" mode="out-in">
          <!-- LOGIN FORM -->
          <b-form v-if="isLogin" key="login" @submit.prevent="login">
            <h3 class="text-white mb-4">Login</h3>
            <b-form-group label="Username / Email" label-class="text-white">
              <b-form-input
                v-model="loginEmail"
                placeholder="Enter your username/email"
                required
              />
            </b-form-group>
            <b-form-group label="Password" label-class="text-white">
              <b-form-input
                type="password"
                v-model="loginPassword"
                placeholder="Enter your password"
                required
              />
            </b-form-group>
            <b-button type="submit" class="btn btn-gradient w-100 mt-3"
              >Login</b-button
            >
          </b-form>

          <!-- SIGNUP FORM -->
          <b-form v-else key="signup" @submit.prevent="signup">
            <h3 class="text-white mb-4">Sign Up</h3>
            <b-form-group label="Username" label-class="text-white">
              <b-form-input
                v-model="signupUsername"
                placeholder="Username"
                required
              />
            </b-form-group>
            <b-form-group label="Full Name" label-class="text-white">
              <b-form-input
                v-model="signupFullname"
                placeholder="Full Name"
                required
              />
            </b-form-group>
            <b-form-group label="Email" label-class="text-white">
              <b-form-input
                type="email"
                v-model="signupEmail"
                label-class="text-white"
                placeholder="Email"
                required
              />
            </b-form-group>
            <b-form-group label="Phone" label-class="text-white">
              <b-form-input
                type="tel"
                v-model="signupPhone"
                placeholder="Phone Number"
              />
            </b-form-group>
            <b-form-group label="Password" label-class="text-white">
              <b-form-input
                type="password"
                v-model="signupPassword"
                placeholder="Password"
                required
              />
            </b-form-group>
            <b-button type="submit" class="btn btn-gradient w-100 mt-3"
              >Sign Up</b-button
            >
          </b-form>
        </transition>
      </div>
    </div>
  </div>
</template>

<script>
import { postData } from "@/services/api.js"; // global API helper

export default {
  name: "AuthPage",
  data() {
    return {
      isLogin: true,
      // Login state
      loginEmail: "",
      loginPassword: "",
      // Signup state
      signupUsername: "",
      signupFullname: "",
      signupEmail: "",
      signupPhone: "",
      signupPassword: "",
    };
  },
  methods: {
    login() {
      if (!this.loginEmail || !this.loginPassword) return;

      // Pre-existing root/admin account
      if (this.loginEmail === "root" && this.loginPassword === "admin") {
        localStorage.setItem(
          "user",
          JSON.stringify({ username: "root", role: "admin" })
        );
        this.$router.push("/dashboard");
        return;
      }

      // API login via global postData
      postData("/login", {
        email: this.loginEmail,
        password: this.loginPassword,
      })
        .then((res) => {
          if (res.success) {
            localStorage.setItem("user", JSON.stringify(res.user));
            this.$router.push("/dashboard");
          } else {
            alert(res.message || "Login failed!");
          }
        })
        .catch((err) => {
          console.error(err);
          alert("Error connecting to API");
        });
    },

    signup() {
      if (
        !this.signupUsername ||
        !this.signupFullname ||
        !this.signupEmail ||
        !this.signupPassword
      )
        return;

      // API signup via global postData
      postData("/signup", {
        username: this.signupUsername,
        fullname: this.signupFullname,
        email: this.signupEmail,
        phone: this.signupPhone,
        password: this.signupPassword,
      })
        .then((res) => {
          if (res.success) {
            alert("Signup successful! You can now login.");
            this.isLogin = true;
          } else {
            alert(res.message || "Signup failed!");
          }
        })
        .catch((err) => {
          console.error(err);
          alert("Error connecting to API");
        });
    },

    toggleForm(isLogin) {
      this.isLogin = isLogin;
    },
  },
};
</script>

<style scoped>
.auth-wrapper {
  background: linear-gradient(135deg, #031b89, #6196fe, #a9b5ff);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.auth-card {
  display: flex;
  width: 900px;
  border-radius: 25px;
  overflow: hidden;
  background: rgba(15, 15, 30, 0.85); /* slightly transparent */
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px); /* gives glass effect */
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.btn-gradient {
  background: linear-gradient(45deg, #573b8a, #6d44b8);
  color: #fff;
  border-radius: 30px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-gradient:hover {
  background: linear-gradient(45deg, #6d44b8, #8a5be6);
  transform: translateY(-2px);
}

.b-form-input {
  border-radius: 15px;
  border: 1px solid #555;
  background-color: #1c1c2e;
  color: #fff;
  padding: 10px 15px;
  transition: all 0.3s ease;
}

.b-form-input:focus {
  outline: none;
  border-color: #6d44b8;
  box-shadow: 0 0 10px rgba(109, 68, 184, 0.6);
  background-color: #2a2a45;
}

.b-form-group label {
  color: #fff;
  font-weight: 600;
}

.auth-left,
.auth-right {
  width: 50%;
  padding: 40px;
}

.auth-left {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #031b89, #6196fe);
}

.auth-right {
  background: #0f0f1e;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.logo {
  width: 80px;
}

.gradient-text {
  font-size: 36px;
  font-weight: 700;
  background: linear-gradient(45deg, #ff6b6b, #feca57);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.btn-gradient {
  background: linear-gradient(45deg, #573b8a, #6d44b8);
  color: #fff;
  border-radius: 30px;
  font-weight: 600;
}

.toggle-btns .btn-link.active {
  font-weight: bold;
  color: #fff;
}

.toggle-btns .btn-link {
  color: #fff;
  margin: 0 10px;
}

.logo {
  width: 80px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.gradient-text {
  font-size: 36px;
  font-weight: 700;
  background: linear-gradient(45deg, #ff6b6b, #feca57);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: textGlow 3s ease-in-out infinite;
}

@keyframes textGlow {
  0%, 100% { filter: drop-shadow(0 0 5px #ff6b6b); }
  50% { filter: drop-shadow(0 0 15px #feca57); }
}

.toggle-btns .btn-link {
  color: #ccc;
  font-weight: 500;
  transition: all 0.3s ease;
}

.toggle-btns .btn-link.active {
  color: #fff;
  font-weight: 700;
  text-decoration: underline;
}

.logo {
  width: 80px;
  animation: spinY 5s linear infinite; /* spins continuously */
  transform-style: preserve-3d; /* preserves 3D effect */
}

@keyframes spinY {
  0% {
    transform: rotateY(0deg);
  }
  100% {
    transform: rotateY(360deg);
  }
}
</style>
