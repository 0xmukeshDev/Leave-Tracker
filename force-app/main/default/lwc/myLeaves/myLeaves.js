import { LightningElement,wire } from 'lwc';
import getMyLeaves from '@salesforce/apex/LeaveRequstController.getMyLeaves';
import LEAVEREQUEST from '@salesforce/schema/LeaveRequest__c'
import NAME from '@salesforce/schema/LeaveRequest__c.Name';
import FROMDATE from '@salesforce/schema/LeaveRequest__c.From_Date__c';
import TODATE from '@salesforce/schema/LeaveRequest__c.To_Date__C';
import REASON from '@salesforce/schema/LeaveRequest__c.Reason__c';
import STATUS from '@salesforce/schema/LeaveRequest__c.Status__c';
import USER from '@salesforce/schema/LeaveRequest__c.User__c';
import MANAGERCOMMENTS from '@salesforce/schema/LeaveRequest__c.Manager_Comment__c';

import USERID from '@salesforce/user/Id';
import {ShowToastEvent} from 'lightning/platformShowToastEvent'
import { refreshApex } from '@salesforce/apex';

const myLeaveFields = {
    Name: {
        label: 'Name',
        fieldName: NAME.fieldApiName
    },

    FromDate: {
        label: 'From Date',
        fieldName: FROMDATE.fieldApiName,
        type: 'date'
    },

    ToDate: {
        label: 'To Date',
        fieldName: TODATE.fieldApiName,
        type: 'date'
    },

    Reason: {
        label: 'Reason',
        fieldName: REASON.fieldApiName
    },

    Status: {
        label: 'Status',
        fieldName: STATUS.fieldApiName,
        cellAttributes: {
            class: { fieldName: 'cellClass' }
        }
    },
     ManagerComment: {
        label: 'Manager Comment',
        fieldName: MANAGERCOMMENTS.fieldApiName
    },
    User:{
        label: 'User',
        fieldName : USER.fieldApiName
    }
};
const actionColumn = {
    label : 'Action',
    type: 'button',
    typeAttributes: {
        label: 'Edit',
        name: 'Edit',
        disabled: { fieldName: 'isEditable' }
    }
};
//[

    // {label:'Requist Id', fieldName : NAME.fieldApiName},
    // {label:'From Date', fieldName : FROMDATE.fieldApiName},
    // {label:'To Date', fieldName : TODATE.fieldApiName},
    // {label:'Reason', fieldName : REASON.fieldApiName},
    // {label:'Status', fieldName : STATUS.fieldApiName, cellAttributes: {class :{fieldName : 'cellClass'}}},
    // {label:'Manger Comment', fieldName : MANAGERCOMMENTS.fieldApiName},
    // {label: 'Action', type: 'button', typeAttributes: {label: 'Edit', name: 'Edit', title: 'Edit',value: 'Edit', disabled: {fieldName: 'isEditable'}}}
//]

export default class MyLeaves extends LightningElement {


    
    recordId = '';
    currentUserId = USERID;
    rawWiredData
    leaveRequestObject = LEAVEREQUEST.objectApiName;
    myLeaves = [];
    myLeaveFields = myLeaveFields;
    columns = [...Object.values(myLeaveFields).filter(col => col.label != 'User') , actionColumn];
    showModal = false;
    

   @wire(getMyLeaves) 
        wiredMyLeave(result){
          this.rawWiredData = result;
          
           
            if(result.data){
                this.myLeaves = result.data.map((item)=>{
                    return {...item,
                        cellClass:item.Status__c === 'Approved'
                            ? 'slds-text-color_success slds-text-align_center'
                            : item.Status__c === 'Rejected'
                            ? 'slds-text-color_error slds-text-align_center'
                            : 'slds-text-align_center',
                        isEditable : item.Status__c  != 'Pending'
                    }
                })
                 console.log("lavel", JSON.stringify(this.myLeaves));
            }
            if(result.error){
                console.log("There was error fetching the data", result.error);
                
            }
        }

        rowActionHandler(event){
            this.showModal = true;
            this.recordId = event.detail.row.Id;
        }
        closeModal(event){
            this.showModal = false;

        }
        recordEditSuccessHandler(event){
            console.log("success");
            
            this.showModal = false;
            this.showToast('Data saved successfully', 'succes', 'success','dismissable');
            refreshApex(this.rawWiredData)
            // this.myLeaves = this.myLeaves.map((row)=>{
            //     if(row.Id === event.detail.Id){
            //        return {
            //             ...row,
            //             Status__c : 'Pending'
            //         }

            //     }
            //     return row;
            // })
        }
        newRequestHandler(){
            this.showModal = true;
            this.recordId = '';
        }

        onSubmitOfLeaveRecord(event){
            event.preventDefault();
            const details = {...event.detail.fields}
            details.Status__c = 'Pending';

            if(new Date(details.From_Date__c) > new Date(details.To_Date__c)){
                this.showToast('From date should not be greater than To date','error', 'error','dismissable');
            }
            else if(new Date() > new Date(details.From_Date__c)){
                this.showToast('From date should be less than Today','error', 'error','dismissable');
            }
            else{
                this.refs.leaveRequestFrom.submit(details);
            }

        }

        get modelHeaderName(){
            return this.recordId === '' ? 'Create new Leave' : 'Update new Leave'
        }
         showToast(message, title, variant,mode){
           const toastEvent =  new ShowToastEvent({message, title, variant,mode});
            this.dispatchEvent(toastEvent);
        }
    
}