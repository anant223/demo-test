# Vercel Deployment Guide for DigiVahan Backend

## 🚀 Deployment Checklist

### ✅ **Pre-deployment Requirements**

1. **Environment Variables Setup**
2. **Database Configuration**
3. **Dependencies Verification**
4. **Build Configuration**

---

## 📋 **Environment Variables**

### **Required Environment Variables**

Set these in your Vercel dashboard under Project Settings → Environment Variables:

```bash
# Database
DB_URL=mongodb+srv://username:password@cluster.mongodb.net/digivahan?retryWrites=true&w=majority

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here-minimum-32-characters

# Node Environment
NODE_ENV=production

# Optional: Custom Port (Vercel handles this automatically)
PORT=3000
```

### **Optional Environment Variables**

```bash
# Twilio (for SMS OTP)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Email Service (for Email OTP)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_SERVICE=gmail

# Redis (if using for caching)
REDIS_URL=redis://username:password@host:port
```

---

## 🗄️ **Database Setup**

### **MongoDB Atlas Configuration**

1. **Create MongoDB Atlas Account**
2. **Create a new cluster**
3. **Create database user with read/write permissions**
4. **Whitelist Vercel IPs** (or use 0.0.0.0/0 for all IPs)
5. **Get connection string and set as DB_URL**

### **Connection String Format**
```
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
```

---

## 🔧 **Deployment Steps**

### **Method 1: Vercel CLI**

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Set Environment Variables**
   ```bash
   vercel env add DB_URL
   vercel env add JWT_SECRET
   vercel env add NODE_ENV
   ```

5. **Redeploy with Environment Variables**
   ```bash
   vercel --prod
   ```

### **Method 2: GitHub Integration**

1. **Push code to GitHub**
2. **Connect GitHub repo to Vercel**
3. **Set environment variables in Vercel dashboard**
4. **Deploy automatically**

---

## 📁 **Project Structure for Vercel**

```
digivahan-backend/
├── src/
│   ├── api/
│   │   └── index.js          # Vercel entry point
│   ├── app.js                # Express app
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── utils/
├── constants/
├── db_config/
├── package.json
├── vercel.json              # Vercel configuration
├── .vercelignore           # Files to ignore
└── VERCEL_DEPLOYMENT.md    # This guide
```

---

## ⚙️ **Vercel Configuration**

### **vercel.json**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "src/api/index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "src/api/index.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  },
  "functions": {
    "src/api/index.js": {
      "maxDuration": 30
    }
  }
}
```

---

## 🧪 **Testing Deployment**

### **Health Check**
```bash
curl https://your-app.vercel.app/health
```

### **API Status**
```bash
curl https://your-app.vercel.app/
```

### **Test Registration**
```bash
curl -X POST https://your-app.vercel.app/api/auth/register/init \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email": "test@example.com",
    "phone": "9876543210",
    "password": "TestPass123",
    "otp_channel": "email"
  }'
```

---

## 🚨 **Common Issues & Solutions**

### **Issue 1: Database Connection Timeout**
**Solution:** Ensure MongoDB Atlas allows connections from all IPs (0.0.0.0/0)

### **Issue 2: Environment Variables Not Loading**
**Solution:** 
1. Check variable names match exactly
2. Redeploy after adding variables
3. Use Vercel CLI: `vercel env pull .env.local`

### **Issue 3: Function Timeout**
**Solution:** Increase `maxDuration` in vercel.json (max 30s for hobby plan)

### **Issue 4: CORS Issues**
**Solution:** CORS is already configured in app.js

### **Issue 5: Cold Start Performance**
**Solution:** 
1. Use MongoDB connection pooling
2. Optimize imports
3. Consider upgrading to Pro plan

---

## 📊 **Performance Optimization**

### **Database Optimization**
- Connection pooling enabled
- Optimized for serverless
- Connection reuse

### **Code Optimization**
- Lazy loading of modules
- Minimal dependencies
- Efficient error handling

---

## 🔒 **Security Considerations**

1. **Environment Variables:** Never commit .env files
2. **JWT Secret:** Use strong, random secrets
3. **Database Access:** Use least privilege principle
4. **CORS:** Configured for production domains
5. **Rate Limiting:** Consider implementing for production

---

## 📈 **Monitoring & Logs**

### **Vercel Dashboard**
- Function logs
- Performance metrics
- Error tracking

### **MongoDB Atlas**
- Database performance
- Connection monitoring
- Query optimization

---

## 🎯 **Production Checklist**

- [ ] Environment variables set
- [ ] Database configured and accessible
- [ ] CORS configured for production domains
- [ ] Error handling implemented
- [ ] Logging configured
- [ ] Health checks working
- [ ] API endpoints tested
- [ ] Performance optimized
- [ ] Security measures in place

---

## 📞 **Support**

If you encounter issues:

1. Check Vercel function logs
2. Verify environment variables
3. Test database connectivity
4. Review error messages
5. Check this documentation

---

## 🎉 **Deployment Complete!**

Your DigiVahan backend should now be running on Vercel! 

**Next Steps:**
1. Test all API endpoints
2. Configure custom domain (optional)
3. Set up monitoring
4. Implement CI/CD pipeline
