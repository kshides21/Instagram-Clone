import React, { useState } from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faSquarePlus, faCommentDots, } from "@fortawesome/free-regular-svg-icons";
import { useStateValue } from "../StateProvider";
import { signOut } from "firebase/auth";
import db, { auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

const Navbar = () => {
  const [{ user }, dispatch] = useStateValue();
  const [openMenu, setOpenMenu] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [imageURL, setImageURL] = useState("");
  const [caption, setCaption] = useState("");

  const navigate = useNavigate();

  const toHome = () => {
    navigate('/');
  }
  const logOut = (e) => {
    signOut(auth)
      .then(() => {
        localStorage.removeItem("user");
        dispatch({
          type: "SET_USER",
          user: null,
        });

        navigate("/login");
      })
      .catch((err) => alert(err));
  };

  const createPost = (e) => {
    e.preventDefault();
    addDoc(collection(db, "posts"), {
      caption,
      imageURL,
      userName: user?.userName,
      photoURL:user?.photoURL === null ? "./user_pic.png" : user?.photoURL,
      timeStamp: serverTimestamp(),
    });
    alert('Your post has been created 🚀🚀🚀')
    setCaption("");
    setImageURL("");
    setOpenDialog(false);
  };

  return (
    <Container>
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Create a Post</DialogTitle>
        <DialogContent>
          <CreatePostForm>
            <InputContainer>
              <input
                type="text"
                placeholder="ImageURL"
                value={imageURL}
                onChange={(e) => setImageURL(e.target.value)}
              />
            </InputContainer>
            <InputContainer>
              <textarea
                type="text"
                placeholder="caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </InputContainer>
          </CreatePostForm>
        </DialogContent>
        <DialogActions>
          <PostCTAButtons>
            <button className="btn__cancel" onClick={() => setOpenDialog(false)}>Cancel</button>
            <button className="btn__post" onClick={createPost}>Post</button>
          </PostCTAButtons>
        </DialogActions>
      </Dialog>
      <Logo onClick={toHome}>
        <img src="./insta__logo.png" alt="" />
      </Logo>
      <SearchBar>
        <input type="text" placeholder="Search..." />
      </SearchBar>
      <Icons>
        <Icon onClick={toHome}>
          <FontAwesomeIcon icon={faHouse} />
        </Icon>
        <Icon>
          <FontAwesomeIcon
            icon={faSquarePlus}
            onClick={() => setOpenDialog(true)}
          />
        </Icon>
        <Icon>
          <FontAwesomeIcon className="dms" icon={faCommentDots} />
        </Icon>
        <Icon>
          <img
            src={user?.photoURL === null ? "./user_pic.png" : user?.photoURL}
            alt=""
            onClick={() => setOpenMenu(!openMenu)}
          />
          <Menu openMenu={openMenu}>
            <MenuElement onClick={() => navigate("/profile")}>
              Profile
            </MenuElement>
            <MenuElement onClick={logOut}>Logout</MenuElement>
          </Menu>
        </Icon>
      </Icons>
    </Container>
  );
};

const Container = styled.div`
  height: 60px;
  padding-top: 5px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-evenly;
  border-bottom: 1px solid lightgray;
  background-color: #fff;
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 100;
  @media (max-width: 768px) {
    justify-content: space-around;
  }
`;
const Logo = styled.div`
  cursor: pointer;

  img {
    height: 58px;
  }
`;
const SearchBar = styled.div`
  height: 30px;
  width: 268px;
  padding: 3px 16px 3px 16px;
  min-height: auto;
  min-width: auto;
  background-color: #efefef;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;

  input {
    background-color: transparent;
    border: none;
    outline: none;
    line-height: 18px;
    font-size: 14px;
    width: 90%;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;
const Icons = styled.div`
  display: flex;
  align-items: center;
  width: 180px;
  justify-content: space-evenly;
  height: 40px;
`;
const Icon = styled.div`
  width: 60px;
  height: 60px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 25px;
    height: 25px;
    border-radius: 50%;
    position: absolute;
  }

  .dms {
    cursor: not-allowed;
  }
`;

const Menu = styled.div`
  position: relative;
  bottom: -60px;
  right: -40px;
  display: ${(props) => (props.openMenu ? "block" : "none")};
  background-color: #fff;
  border: 1px solid darkgray;
  width: 130px;
  border-radius: 5px;
`;

const MenuElement = styled.div`
  height: 20px;
  width: 100px;
  color: #6c6c6cff;
  border-bottom: 1px solid lightgray;
  padding: 10px;
  text-align: center;
  &:hover {
    background-color: #e1e1e1f7;
  }
`;

const CreatePostForm = styled.div`
  display: flex;
  flex-direction: column;
  padding-top: 20px;
  align-items: center;
  height: 320px;
`;

const InputContainer = styled.div`
  width: 90%;
  height: 33px;
  margin-bottom: 20px;
  input {
    width: 100%;
    height: 100%;
    border: 1px solid lightgray;
    padding: 4px;
    outline: none;
  }

  textarea {
    width: 100%;
    height: 200px;
    resize: none;
    border: 1px solid lightgray;
    padding: 4px;
    outline: none;
  }
`;

const PostCTAButtons = styled.div`
  button {
    width: 100px;
    height: 33px;
    margin-right: 10px;
    cursor: pointer;
    border: none;
    outline: none;
    color: #fff;
    border-radius: 5px;
  }

  .btn__cancel {
    background-color: red;
  }

  .btn__post {
    background-color: #0976baff;
  }
`;

export default Navbar;
