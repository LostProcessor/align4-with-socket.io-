import express from "express";
import http from "http";
import { Server } from "socket.io";
import {
    canDoThisMove,
    addToGrid,
    checkCanNotDo,
    nextMove,
    checkBoard,
} from "./utils.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
    },
});

let turn = "y";
let grid = [];
let socket_to_color = new Map();
let color_to_socket = new Map();
let connected = new Set();

function init() {
    grid = [];

    for (let i = 0; i < 6; i++) {
        let cur = [];

        for (let d = 0; d < 7; d++) {
            cur.push(0);
        }

        grid.push(cur);
    }
}

io.use((socket, next) => {
    if (connected.has(socket.handshake.auth.userId)) {
        io.emit("waiting");

        if (connected.size == 2) {
            io.emit("noWaiting");
         
            for (const [color, id] of color_to_socket) {
                if (color == turn) {
                    io.to(id).emit("yourTurn", grid);
                } else {
                    io.to(id).emit("notYourTurn", grid);
                }
            }
        }

        return;
    }

    if (socket_to_color.size >= 2) {
        return next(new Error("Server is full"));
    }

    next();
});

io.on("connection", (socket) => {
    console.log(
        `Client connected: ${socket.id} (${io.engine.clientsCount} clients)`
    );

    const { userId } = socket.handshake.auth;

    socket.join(userId);
    connected.add(userId);

    if (!color_to_socket.has("y")) {
        color_to_socket.set("y", userId);
        socket_to_color.set(userId, "y");
    } else {
        color_to_socket.set("r", userId);
        socket_to_color.set(userId, "r");
    }

    if (socket_to_color.size == 1) {
        io.emit("waiting");
    } else {
        init();
        io.emit("waiting");
        io.emit("noWaiting");

        for (const [color, id] of color_to_socket) {
            if (color == turn) {
                io.to(id).emit("yourTurn", grid);
            } else {
                io.to(id).emit("notYourTurn", grid);
            }
        }
    }

    socket.on("disconnect", (reason) => {
        console.log(`Client disconnected: ${socket.id} (${reason})`);

        console.log(
            `Clients remaining: ${io.engine.clientsCount}`
        );

        connected.delete(userId);

        const color = socket_to_color.get(userId);

        if (color) {
            socket_to_color.delete(userId);
            color_to_socket.delete(color);
        }

        io.emit("waiting");
    });

    socket.on("move", (data) => {
        const color = socket_to_color.get(userId);

        if (color == turn && canDoThisMove(grid, parseInt(data))) {
            
            grid = addToGrid(grid,parseInt(data), turn);

            let is_win = checkBoard(grid,turn);
            let no_more_place = checkCanNotDo(grid);
         
            if (is_win || no_more_place) {
                if (is_win) {
                    let winner = color_to_socket.get(turn);
                    io.to(winner).emit("Won");

                    if (turn == "r") {
                        let looser = color_to_socket.get("y");
                        io.to(looser).emit("Loose");
                    } else {
                        let looser = color_to_socket.get("r");
                        io.to(looser).emit("Loose");
                    }
                } else {
                    io.emit("Draw");
                }

                setTimeout(() => {
                    init();
                }, 2000);
            }
            turn = nextMove(turn);
        }

        

        for (const [color, id] of color_to_socket) {
            if (color == turn) {
                io.to(id).emit("yourTurn", grid);
            } else {
                io.to(id).emit("notYourTurn", grid);
            }
        }
    });
});

server.listen(3000, () => {
    console.log("listening on *:3000");
});