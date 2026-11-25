FROM harbor.xxxxxxx.cn/node/node:22.17.0

WORKDIR /app/
COPY . .

RUN npm install --registry=https://registry.npmmirror.com
RUN npm run build


FROM harbor.xxxxxxx.cn/nginx/nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/my.conf

COPY --from=0 /app/dist /usr/share/nginx/html

EXPOSE 80
