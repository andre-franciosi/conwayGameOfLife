FROM emscripten/emsdk:3.1.51

RUN apt-get update && apt-get install -y git

WORKDIR /app

COPY package.json ./

USER root
RUN npm install

RUN mkdir -p node_modules/.cache && chmod -R 777 node_modules

EXPOSE 3000

CMD ["npm", "start"]