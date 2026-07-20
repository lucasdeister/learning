import React from 'react';

import { ToastContainer } from 'react-toastify';

function Toast(){

  return (
      <div>
        <ToastContainer autoClose={2000}/>
      </div>
  );
};

export default Toast;
