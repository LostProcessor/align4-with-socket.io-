import { useState } from "react";
import arrow from "./static/arrow.png";
import stop from "./static/stop.png";
import { io } from "socket.io-client";
import Modal from "react-modal";
import { useRef } from "react";

import "./App.css";
Modal.setAppElement("#root");
function App() {

  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [grid, setGrid] = useState([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]]);
  const [openModal, setOpenModal] = useState(false);
  const [openModalWait,setOpenModalWait] = useState(false)
  const [myTurn, setMyTurn] = useState(false)
  const [gameStatus,setGameStatus] = useState('')
  const [openModalGameStatus,setOpenModalGameStatus] = useState(false)

  function closeGameStatus(){
      setOpenModalGameStatus(false)
      setGrid([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]])
  }
  
  function closeModal() {
    setOpenModal(false);
  }
  function closeModalWait(){
      setOpenModalWait(false)
  }


  function getUserId() {
    let id = localStorage.getItem("userId");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("userId", id);
    }

    return id;
  }

  function startConnexion() {
     socketRef.current = io("http://localhost:3000", {
        auth: {
            userId: getUserId(),
        },
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("Connected:", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.log("Connection rejected:", err.message);
      setOpenModal(true)
    });

    socket.on("waiting",()=>{
        setConnected(true)
        setOpenModalWait(true)
    })
    socket.on('noWaiting',()=>{
        setConnected(true)
        closeModalWait()
    })

    socket.on('yourTurn',(grid) => {
        console.log('turn  received')
        setGrid(grid)
        setMyTurn(true)
    })

    socket.on('notYourTurn',(grid) => {
        console.log('turn  received')
        setGrid(grid)
        setMyTurn(false)
    })
    socket.on('Won',()=>{
    
        setOpenModalGameStatus(true)
        setGameStatus('You won !!!')
    })
    socket.on('Loose',()=>{
      
        setGameStatus('You Loose')
        setOpenModalGameStatus(true)

    })
    socket.on('Draw',()=>{
        setGameStatus("It's a draw ...")
        setOpenModalGameStatus(true)
    })
  }

  function move(col) {

    if(myTurn){
        socketRef.current.emit('move',col)
    }
    
  }
  return connected ? (
    <div className='background'> 
      <Modal
        isOpen={openModalWait}
        onRequestClose={closeModal}
        contentLabel="info"
        className="modal"
        overlayClassName="overlay"
      >
      <p>Waiting for the other player , loading ... </p>
      </Modal>
      <Modal
        isOpen={openModalGameStatus}
        onRequestClose={closeGameStatus}
        contentLabel="info"
        className="modal"
        overlayClassName="overlay"
      >
      <p>{gameStatus}</p>
      <button onClick={closeGameStatus}></button>

      </Modal>
    <div className="boardWrapper">
      <div className="images">
        <img className="indicator" src={(myTurn && grid[0][0] == 0)  ? arrow : stop} onClick={()=> move(0)} alt="Arrow" />
        <img className="indicator" src={(myTurn && grid[0][1] == 0)  ? arrow : stop} onClick={()=> move(1)} alt="Arrow" />
        <img className="indicator" src={(myTurn && grid[0][2] == 0) ? arrow : stop} onClick={()=> move(2)} alt="Arrow" />
        <img className="indicator" src={(myTurn && grid[0][3] == 0)  ? arrow : stop} onClick={()=> move(3)} alt="Arrow" />
        <img className="indicator" src={(myTurn && grid[0][4] == 0) ? arrow : stop} onClick={()=> move(4)} alt="Arrow" />
        <img className="indicator" src={(myTurn && grid[0][5] == 0)  ? arrow : stop} onClick={()=> move(5)} alt="Arrow" />
        <img className="indicator" src={(myTurn && grid[0][6] == 0)  ? arrow : stop} onClick={()=> move(6)} alt="Arrow" />
      </div>

      <div className="bluePlastic">
        <div className="insideGrid">
          <div className={`token ${grid[0][0] === 0 ? "white" : grid[0][0] === "r" ? "red" : "yellow"}`}></div>
          <div className={`token ${grid[0][1] === 0 ? "white" : grid[0][1] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[0][2]  === 0 ? "white" : grid[0][2] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[0][3] === 0 ? "white" : grid[0][3] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[0][4] === 0 ? "white" : grid[0][4] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[0][5] === 0 ? "white" : grid[0][5] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[0][6] === 0 ? "white" : grid[0][6] === "r" ? "red" : "yellow"}`} ></div>

          <div className={`token ${grid[1][0] === 0 ? "white" : grid[1][0] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[1][1] === 0 ? "white" : grid[1][1] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[1][2] === 0 ? "white" : grid[1][2] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[1][3]=== 0 ? "white" : grid[1][3] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[1][4] === 0 ? "white" : grid[1][4] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[1][5] === 0 ? "white" : grid[1][5] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[1][6] === 0 ? "white" : grid[1][6] === "r" ? "red" : "yellow"}`} ></div>

          <div className={`token ${grid[2][0] === 0 ? "white" : grid[2][0] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[2][1] === 0 ? "white" : grid[2][1] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[2][2] === 0 ? "white" : grid[2][2] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[2][3] === 0 ? "white" : grid[2][3] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[2][4] === 0 ? "white" : grid[2][4] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[2][5] === 0 ? "white" : grid[2][5] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[2][6] === 0 ? "white" : grid[2][6] === "r" ? "red" : "yellow"}`} ></div>

          <div className={`token ${grid[3][0] === 0 ? "white" : grid[3][0] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[3][1] === 0 ? "white" : grid[3][1] === "r" ? "red" : "yellow"}`}></div>
          <div className={`token ${grid[3][2] === 0 ? "white" : grid[3][2] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[3][3] === 0 ? "white" : grid[3][3] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[3][4] === 0 ? "white" : grid[3][4] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[3][5] === 0 ? "white" : grid[3][5] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[3][6] === 0 ? "white" : grid[3][6] === "r" ? "red" : "yellow"}`} ></div>

          <div className={`token ${grid[4][0] === 0 ? "white" : grid[4][0] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[4][1] === 0 ? "white" : grid[4][1] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[4][2] === 0 ? "white" : grid[4][2] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[4][3] === 0 ? "white" : grid[4][3] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[4][4] === 0 ? "white" : grid[4][4] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[4][5] === 0 ? "white" : grid[4][5] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[4][6] === 0 ? "white" : grid[4][6] === "r" ? "red" : "yellow"}`} ></div>

          <div className={`token ${grid[5][0] === 0 ? "white" : grid[5][0] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[5][1] === 0 ? "white" : grid[5][1] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[5][2] === 0 ? "white" : grid[5][2] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[5][3] === 0 ? "white" : grid[5][3] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[5][4] === 0 ? "white" : grid[5][4] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[5][5] === 0 ? "white" : grid[5][5] === "r" ? "red" : "yellow"}`} ></div>
          <div className={`token ${grid[5][6] === 0 ? "white" : grid[5][6] === "r" ? "red" : "yellow"}`} ></div>
        </div>
      </div>
    </div>
    </div>
  ) : (
    <div id="connectionScreen">
      <Modal
      isOpen={openModal}
      onRequestClose={closeModal}
      contentLabel="info"
      className="modal"
      overlayClassName="overlay"
    >
      <p>it seems you're too late , already two players are registered</p>
      <button onClick={closeModal}>Close</button>
    </Modal>
        <button id="connexionButton" onClick={startConnexion}>
          Try to connect
        </button>
    
    </div>
  );
}

export default App;