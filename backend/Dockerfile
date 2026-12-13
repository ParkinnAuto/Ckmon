FROM golang:1.27.5
WORKDIR /app

COPY go.mod ./
COPY *.go ./
RUN go build -o /usr/local/bin/ckmon-api .

EXPOSE 5001
CMD ["ckmon-api"]
