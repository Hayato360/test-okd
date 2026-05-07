# Use the official lightweight Node.js 20 image
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the port the app runs on. 
# 8080 is common for OKD/OpenShift apps running as non-root
EXPOSE 8080

# Command to run the application
CMD [ "npm", "start" ]
