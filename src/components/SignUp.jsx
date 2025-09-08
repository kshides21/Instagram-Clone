import React, { useState } from "react";
import styled from "styled-components";
import { query, collection, where, getDocs, setDoc, doc } from 'firebase/firestore';
import db, { auth } from '../firebase'
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { useNavigate } from "react-router-dom";

function SignUp() {
  const [email, setEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const navigate = useNavigate();

  const createAccount = async (e) => {
    e.preventDefault();
    const username__query = await query(
      collection(db,'users'),
      where('userName', '==', userName)
    )

    const username__exists = await getDocs(username__query);

    if (username__exists.docs.length === 0) {
      if(userName.length > 0 && email.length > 0 && password.length > 0) {
        createUserWithEmailAndPassword(auth, email, password)
        .then( async (userCredential) => {
          updateProfile(userCredential.user, {
            displayName: userName,
            photoURL: photoURL,
          });

          await setDoc(doc(db, 'users', userCredential.user.uid), {
            email,
            userName,
            photoURL,
          });

          setEmail("");
          setUserName("");
          setPassword("");
          setPhotoURL("");
          alert("Your account is created!");
          navigate("/login")
        }
      ).catch(err => alert(err));
      } else {
        alert("Please the fill the inputs")
      }
    } else {
      alert("Username exists already");
    }
  };

  return (
    <Container>
      <Main>
        <Form onSubmit={createAccount}>
          <Logo>
            <img src="./insta__logo.png" alt="" />
          </Logo>

          <InputContainer>
            <input
              type="email"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
            />
          </InputContainer>
          <InputContainer>
            <input type="text" placeholder="Username" 
            onChange={(e) => setUserName(e.target.value)}
              value={userName}/>
          </InputContainer>
          <InputContainer>
            <input type="password" placeholder="Password" 
            onChange={(e) => setPassword(e.target.value)}
              value={password}/>
          </InputContainer>
          <InputContainer>
            <input type="text" placeholder="PhotoURL (optional)" 
            onChange={(e) => setPhotoURL(e.target.value)}
              value={photoURL}/>
          </InputContainer>

          <button onClick={createAccount}>Sign Up</button>
        </Form>

        <LogInContainer>
          <p>
            Already have an account? <span onClick={() => navigate('/login')}>Log In</span>
          </p>
        </LogInContainer>
      </Main>
    </Container>
  );
}

const Container = styled.div`
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
`;
const Main = styled.main``;
const Form = styled.form`
  background: #fff;
  border: 1px solid lightgray;
  padding: 20px;
  min-width: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;

  button {
    height: 32px;
    width: 230px;
    background-color: #0095f6;
    border: none;
    outline: none;
    border-radius: 5px;
    margin-top: 30px;
    font-size: 14px;
    color: #fff;
    cursor: pointer;
  }
`;
const Logo = styled.div`
  width: 250px;
  img {
    width: 100%;
  }
`;
const InputContainer = styled.div`
  height: 25px;
  width: 250px;
  margin-top: 20px;
  input {
    height: 100%;
    width: 100%;
    background-color: #fafafa;
    border: 1px solid gray;
    padding: 5px;
    border-radius: 8px;
  }
`;

const LogInContainer = styled.div`
  border: 1px solid lightgray;
  padding: 20px;
  background: #fff;
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;

  p {
    font-size: 14px;
    span {
      color: #18a4f8;
      font-weight: 600;
      cursor: pointer;
    }
    span:hover {
      text-decoration: underline;
    }
  }
`;

export default SignUp;
