# Use an official Node.js runtime as a parent image
FROM node:14.21.3

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install app dependencies
RUN npm install --force

# Bundle app source
COPY . .

# Expose the port that your app will run on
EXPOSE 10064

# Define the command to run your application
CMD ["npm", "start"]