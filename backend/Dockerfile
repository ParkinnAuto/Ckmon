FROM golang:1.27.5 AS build
WORKDIR /app

COPY go.mod ./
COPY *.go ./
RUN CGO_ENABLED=0 go build -o /out/ckmon-api .

FROM scratch
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --from=build /out/ckmon-api /ckmon-api

USER 65532:65532
EXPOSE 5001
CMD ["/ckmon-api"]
